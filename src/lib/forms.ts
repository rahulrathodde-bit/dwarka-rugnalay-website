/**
 * Validation shared by the browser forms and the API, so both always apply the same rules.
 * Errors are translation keys under "form.errors".
 */
import { locales } from "./routes";
import { bookableServiceIds, type ServiceId } from "./site";

export const genders = ["female", "male", "other", "undisclosed"] as const;
export const times = ["morning", "afternoon", "evening", "any"] as const;
export const maxDaysAhead = 90;

export type Appointment = {
  kind: "appointment";
  name: string;
  mobile: string;
  age: number;
  gender: (typeof genders)[number];
  date: string;
  time: (typeof times)[number];
  reason: string;
  language: (typeof locales)[number];
};
/** From the popup. Only name and mobile are required, so it takes a few seconds. */
export type QuickRequest = {
  kind: "quick";
  name: string;
  mobile: string;
  service: ServiceId | null;
  date: string | null;
  time: (typeof times)[number] | null;
  message: string | null;
  language: (typeof locales)[number];
};
export type ContactMessage = { kind: "contact"; name: string; mobile: string; message: string };
export type Enquiry = Appointment | QuickRequest | ContactMessage;

export type FormKind = Enquiry["kind"];

export type Errors = Record<string, string>;
type Result<Data> = { ok: true; data: Data } | { ok: false; errors: Errors };
type Input = Record<string, unknown>;

const text = (value: unknown) => (typeof value === "string" ? value.replace(/\s+/g, " ").trim() : "");

/** Phones in India may type Devanagari digits: ९८२२ → 9822. */
export const toLatinDigits = (value: string) =>
  value.replace(/[०-९]/g, (digit) => String(digit.charCodeAt(0) - 0x0966));

/** Returns a 10-digit Indian mobile number, or null. Accepts +91, 91 and 0 prefixes. */
export function normaliseMobile(value: string) {
  const compact = toLatinDigits(value).replace(/[\s().-]/g, "");
  const match = /^(?:\+?91|0)?([6-9]\d{9})$/.exec(compact);
  return match ? match[1] : null;
}

/** Today in India as YYYY-MM-DD, wherever the server or browser runs. */
export function indiaDate(daysAhead = 0, now = new Date()) {
  const date = new Date(now.getTime() + daysAhead * 86_400_000);
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(date);
}

function isCalendarDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

function checkPerson(input: Input, errors: Errors) {
  const name = text(input.name);
  if (!name) errors.name = "nameRequired";
  else if (name.length < 2 || name.length > 80 || !/\p{L}/u.test(name)) errors.name = "nameInvalid";

  const typedMobile = text(input.mobile);
  const mobile = normaliseMobile(typedMobile);
  if (!typedMobile) errors.mobile = "mobileRequired";
  else if (!mobile) errors.mobile = "mobileInvalid";

  if (input.consent !== true && input.consent !== "on") errors.consent = "consentRequired";
  return { name, mobile: mobile ?? "" };
}

const dateError = (date: string, now: Date) =>
  !isCalendarDate(date) || date < indiaDate(0, now) || date > indiaDate(maxDaysAhead, now);

export function validateAppointment(input: Input, now = new Date()): Result<Appointment> {
  const errors: Errors = {};
  const person = checkPerson(input, errors);

  const typedAge = toLatinDigits(text(String(input.age ?? "")));
  const age = Number(typedAge);
  if (!typedAge) errors.age = "ageRequired";
  else if (!/^\d{1,3}$/.test(typedAge) || age > 120) errors.age = "ageInvalid";

  const gender = genders.find((value) => value === input.gender);
  if (!gender) errors.gender = "genderRequired";

  const date = text(input.date);
  if (!date) errors.date = "dateRequired";
  else if (dateError(date, now)) errors.date = "dateInvalid";

  const time = times.find((value) => value === input.time);
  if (!time) errors.time = "timeRequired";

  const reason = text(input.reason);
  if (!reason) errors.reason = "reasonRequired";
  else if (reason.length < 3 || reason.length > 500) errors.reason = "reasonInvalid";

  const language = locales.find((value) => value === input.language);
  if (!language) errors.language = "languageRequired";

  if (Object.keys(errors).length || !gender || !time || !language) return { ok: false, errors };
  return { ok: true, data: { kind: "appointment", ...person, age, gender, date, time, reason, language } };
}

export function validateQuick(input: Input, now = new Date()): Result<QuickRequest> {
  const errors: Errors = {};
  const person = checkPerson(input, errors);
  const date = text(input.date);
  if (date && dateError(date, now)) errors.date = "dateInvalid";
  const message = text(input.message);
  if (message.length > 500) errors.message = "messageInvalid";
  if (Object.keys(errors).length) return { ok: false, errors };
  return {
    ok: true,
    data: {
      kind: "quick",
      ...person,
      service: bookableServiceIds.find((id) => id === input.service) ?? null,
      date: date || null,
      time: times.find((value) => value === input.time) ?? null,
      message: message || null,
      language: locales.find((value) => value === input.language) ?? "en",
    },
  };
}

export function validateContact(input: Input): Result<ContactMessage> {
  const errors: Errors = {};
  const person = checkPerson(input, errors);
  const message = text(input.message);
  if (!message) errors.message = "messageRequired";
  else if (message.length < 3 || message.length > 500) errors.message = "messageInvalid";
  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, data: { kind: "contact", ...person, message } };
}

export const validators = { appointment: validateAppointment, quick: validateQuick, contact: validateContact };
