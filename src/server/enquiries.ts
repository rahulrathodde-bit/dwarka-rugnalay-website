import { randomInt } from "node:crypto";
import type { Enquiry, Errors } from "@/lib/forms";
import { indiaDate } from "@/lib/forms";
import type { SubmitResult } from "@/lib/submit";
import { activeChannels, type Channel } from "./channels";
import { TooManyRequests } from "./database";

const maxBody = 8_000;
const windowMs = 10 * 60_000;
const maxPerWindow = 10; // generous, because mobile networks share addresses

/**
 * Best-effort limit per server instance. It stops simple abuse. For a hard limit across
 * instances add a firewall rate-limit rule on /api/* at the hosting provider.
 */
const hits = new Map<string, number[]>();
function limited(ip: string, now = Date.now()) {
  const recent = (hits.get(ip) ?? []).filter((time) => now - time < windowMs);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5_000) hits.delete(hits.keys().next().value as string);
  return recent.length > maxPerWindow;
}

/** Easy to read out over the phone: no 0/O or 1/I. */
function newReference() {
  const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const code = Array.from({ length: 5 }, () => letters[randomInt(letters.length)]).join("");
  return `DR-${indiaDate().slice(2).replaceAll("-", "")}-${code}`;
}

const reply = (body: SubmitResult, status: number) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

type Validate = (input: Record<string, unknown>) => { ok: true; data: Enquiry } | { ok: false; errors: Errors };

export async function handleEnquiry(
  request: Request,
  validate: Validate,
  channels: Channel[] = activeChannels(),
): Promise<Response> {
  // Browsers always send Origin with a cross-site POST, so another website cannot submit this form.
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (origin && URL.canParse(origin) && new URL(origin).host !== host) return reply({ status: "failed" }, 403);
  if (!request.headers.get("content-type")?.startsWith("application/json")) return reply({ status: "failed" }, 415);

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (limited(ip)) return reply({ status: "limited" }, 429);

  let input: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (raw.length > maxBody) return reply({ status: "failed" }, 413);
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("not an object");
    input = parsed as Record<string, unknown>;
  } catch {
    return reply({ status: "failed" }, 400);
  }

  // Hidden field that people never see. A filled one is dropped without telling the bot.
  if (input.website) return reply({ status: "failed" }, 400);
  // Nobody types a name and a mobile number in under two seconds.
  if (typeof input.elapsed === "number" && input.elapsed < 2_000) return reply({ status: "failed" }, 400);

  const result = validate(input);
  if (!result.ok) return reply({ status: "invalid", errors: result.errors }, 422);
  // Nothing is configured to take the request, so the patient must not think that it arrived.
  if (!channels.length) return reply({ status: "failed" }, 503);

  const delivery = { reference: newReference(), receivedAt: new Date().toISOString(), enquiry: result.data };
  // Patient details are never written to the logs.
  const send = async (group: Channel[]) => {
    const outcomes = await Promise.allSettled(group.map((channel) => channel.send(delivery)));
    outcomes.forEach((outcome, index) => {
      if (outcome.status === "rejected")
        console.error(`Enquiry ${delivery.reference}: ${group[index].name} failed`, String(outcome.reason?.code ?? outcome.reason?.name ?? "error"));
    });
    return outcomes;
  };

  // Store first. If a store is configured but none accepts the request, the patient is told that it
  // failed, and staff are not alerted about something that they cannot find.
  const stores = channels.filter((channel) => channel.role === "store");
  const notifiers = channels.filter((channel) => channel.role === "notify");
  if (stores.length) {
    const outcomes = await send(stores);
    if (outcomes.every((outcome) => outcome.status === "rejected")) {
      const limitReached = outcomes.some((outcome) => outcome.status === "rejected" && outcome.reason instanceof TooManyRequests);
      return limitReached ? reply({ status: "limited" }, 429) : reply({ status: "failed" }, 502);
    }
  }
  const alerts = await send(notifiers);
  if (!stores.length && alerts.every((outcome) => outcome.status === "rejected")) return reply({ status: "failed" }, 502);
  return reply({ status: "received", reference: delivery.reference }, 200);
}
