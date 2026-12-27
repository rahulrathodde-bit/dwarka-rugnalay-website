import postgres from "postgres";
import type { Delivery } from "./channels";

const maxPerMobilePerDay = 5;
let client: { url: string; sql: postgres.Sql } | undefined;

function connect(url: string) {
  // One small pool per server instance. `prepare: false` works with connection poolers.
  if (client?.url !== url) client = { url, sql: postgres(url, { max: 3, idle_timeout: 20, connect_timeout: 8, prepare: false }) };
  return client.sql;
}

/** Stores a request. Values are always sent as parameters, never as part of the SQL text. */
export async function storeRequest(url: string, { reference, receivedAt, enquiry }: Delivery) {
  const sql = connect(url);
  const [{ recent }] = await sql`
    select count(*)::int as recent from patient_requests
    where mobile = ${enquiry.mobile} and received_at > now() - interval '1 day'`;
  if (recent >= maxPerMobilePerDay) throw new TooManyRequests();

  const row = {
    reference,
    received_at: receivedAt,
    consent_at: receivedAt,
    kind: enquiry.kind,
    name: enquiry.name,
    mobile: enquiry.mobile,
    age: "age" in enquiry ? enquiry.age : null,
    gender: "gender" in enquiry ? enquiry.gender : null,
    service: "service" in enquiry ? enquiry.service : null,
    preferred_date: "date" in enquiry ? enquiry.date : null,
    preferred_time: "time" in enquiry ? enquiry.time : null,
    language: "language" in enquiry ? enquiry.language : null,
    message: "reason" in enquiry ? enquiry.reason : enquiry.message,
  };
  await sql`insert into patient_requests ${sql(row)}`;
}

/** The same mobile number has already sent the most requests allowed in one day. */
export class TooManyRequests extends Error {
  constructor() {
    super("daily limit for this mobile number");
  }
}
