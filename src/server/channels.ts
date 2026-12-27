import { createHmac } from "node:crypto";
import type { Enquiry } from "@/lib/forms";
import { site } from "@/lib/site";
import { storeRequest } from "./database";

/**
 * Where an accepted enquiry goes. A channel is active only when all of its environment
 * variables are set (see .env.example). With none active the API refuses every request.
 */
export type Delivery = { reference: string; receivedAt: string; enquiry: Enquiry };
export type Channel = {
  name: string;
  /** "store" keeps the request. "notify" only tells the staff that there is one. */
  role: "store" | "notify";
  send: (delivery: Delivery) => Promise<void>;
};

type Env = Record<string, string | undefined>;

async function post(url: string, body: string, headers: Record<string, string> = {}) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body,
    signal: AbortSignal.timeout(8_000),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response;
}

function summary({ reference, enquiry }: Delivery, stored: boolean) {
  const { kind, ...all } = enquiry;
  const heading = kind === "contact" ? "Website message" : "Appointment request";
  // Email is easy to forward. When the request is stored, symptoms stay in the database.
  const fields = Object.entries(all).filter(
    ([key, value]) => value !== null && !(stored && (key === "reason" || key === "message")),
  );
  return {
    subject: `${heading} ${reference}`,
    text: [
      `${heading} (${reference})`,
      ...fields.map(([key, value]) => `${key}: ${value}`),
      ...(stored ? ["The message or symptoms are in the request list."] : []),
      "",
      "Call the patient to confirm. Nothing has been promised to them yet.",
    ].join("\n"),
  };
}

export function activeChannels(env: Env = process.env): Channel[] {
  const channels: Channel[] = [];

  // Any Postgres database. docs/schema.sql has the table.
  if (env.DATABASE_URL) {
    const url = env.DATABASE_URL;
    channels.push({ name: "database", role: "store", send: (delivery) => storeRequest(url, delivery) });
  }

  // n8n Webhook node. Verify X-Signature (HMAC-SHA256 of the raw body) in the workflow.
  if (env.N8N_WEBHOOK_URL && env.N8N_WEBHOOK_SECRET) {
    const { N8N_WEBHOOK_URL: url, N8N_WEBHOOK_SECRET: secret } = env;
    channels.push({
      name: "n8n",
      role: "store",
      async send(delivery) {
        const body = JSON.stringify(delivery);
        await post(url, body, { "X-Signature": createHmac("sha256", secret).update(body).digest("hex") });
      },
    });
  }

  // Google Sheets through docs/google-sheets.gs, deployed as an Apps Script web app.
  if (env.GOOGLE_SHEETS_WEBAPP_URL && env.GOOGLE_SHEETS_TOKEN) {
    const { GOOGLE_SHEETS_WEBAPP_URL: url, GOOGLE_SHEETS_TOKEN: token } = env;
    channels.push({
      name: "google-sheets",
      role: "store",
      async send(delivery) {
        const response = await post(url, JSON.stringify({ token, ...delivery }));
        // Apps Script answers 200 even when the script rejects the request.
        const result = (await response.json()) as { ok?: boolean };
        if (!result.ok) throw new Error("rejected by script");
      },
    });
  }

  // Hospital appointment management system, or any REST API that accepts this JSON.
  if (env.HMS_API_URL && env.HMS_API_TOKEN) {
    const { HMS_API_URL: url, HMS_API_TOKEN: token } = env;
    channels.push({
      name: "hms",
      role: "store",
      async send(delivery) {
        await post(url, JSON.stringify(delivery), {
          Authorization: `Bearer ${token}`,
          "Idempotency-Key": delivery.reference,
        });
      },
    });
  }

  const stored = channels.some((channel) => channel.role === "store");

  // Email through Resend.
  if (env.RESEND_API_KEY && env.EMAIL_FROM && env.EMAIL_TO) {
    const { RESEND_API_KEY: key, EMAIL_FROM: from, EMAIL_TO: to } = env;
    channels.push({
      name: "email",
      role: "notify",
      async send(delivery) {
        await post("https://api.resend.com/emails", JSON.stringify({ from, to: to.split(","), ...summary(delivery, stored) }), {
          Authorization: `Bearer ${key}`,
        });
      },
    });
  }

  // Alert to hospital staff through the WhatsApp Cloud API. It uses an approved template with
  // three text values: reference, patient name, mobile. The reason for the visit is left out.
  if (
    env.WHATSAPP_API_VERSION && env.WHATSAPP_PHONE_NUMBER_ID && env.WHATSAPP_ACCESS_TOKEN &&
    env.WHATSAPP_TEMPLATE
  ) {
    const version = env.WHATSAPP_API_VERSION;
    const sender = env.WHATSAPP_PHONE_NUMBER_ID;
    const token = env.WHATSAPP_ACCESS_TOKEN;
    const numbers = env.WHATSAPP_STAFF_NUMBERS?.split(",").map((number) => number.trim()).filter(Boolean) ?? [];
    // One channel for each number, so a failure on one phone does not stop the alert to the other.
    (numbers.length ? numbers : site.whatsapp.map(({ number }) => number)).forEach((to, index) => {
      channels.push({
        name: `whatsapp ${index + 1}`,
        role: "notify",
        async send({ reference, enquiry }) {
          await post(
            `https://graph.facebook.com/${version}/${sender}/messages`,
            JSON.stringify({
              messaging_product: "whatsapp",
              to,
              type: "template",
              template: {
                name: env.WHATSAPP_TEMPLATE,
                language: { code: env.WHATSAPP_TEMPLATE_LANGUAGE || "en" },
                components: [
                  {
                    type: "body",
                    parameters: [reference, enquiry.name, enquiry.mobile].map((text) => ({ type: "text", text })),
                  },
                ],
              },
            }),
            { Authorization: `Bearer ${token}` },
          );
        },
      });
    });
  }

  return channels;
}
