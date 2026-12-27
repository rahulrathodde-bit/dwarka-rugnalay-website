import type { Errors, FormKind } from "./forms";

export type SubmitResult =
  /** The patient sends this text on WhatsApp. `opened` is false if the browser blocked the window. Whether the patient pressed send is not known. */
  | { status: "whatsapp"; text: string; opened: boolean }
  | { status: "received"; reference: string }
  | { status: "invalid"; errors: Errors }
  | { status: "limited" }
  | { status: "failed" };

/** Sends a form to the hospital's API. Only "received" means that the hospital has it. */
const endpoints: Record<FormKind, string> = {
  appointment: "/api/appointments",
  quick: "/api/quick-appointment",
  contact: "/api/contact",
};

export async function submitForm(kind: FormKind, values: object): Promise<SubmitResult> {
  try {
    const response = await fetch(endpoints[kind], {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
      signal: AbortSignal.timeout(20_000),
    });
    if (response.status === 429) return { status: "limited" };
    const body = (await response.json()) as SubmitResult;
    const known = ["received", "invalid"].includes(body?.status);
    return known ? body : { status: "failed" };
  } catch {
    return { status: "failed" };
  }
}
