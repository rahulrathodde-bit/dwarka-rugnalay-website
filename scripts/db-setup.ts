/** Creates the table for patient requests in the database at DATABASE_URL. */
import { readFile } from "node:fs/promises";
import path from "node:path";
import postgres from "postgres";

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Set DATABASE_URL first, for example in .env.local");
  const sql = postgres(url, { max: 1, prepare: false, onnotice: () => {} });
  try {
    await sql.unsafe(await readFile(path.resolve(import.meta.dirname, "../docs/schema.sql"), "utf8"));
    const [{ count }] = await sql`select count(*)::int as count from patient_requests`;
    console.log(`Ready. Table patient_requests holds ${count} request(s).`);
  } finally {
    await sql.end();
  }
}
main().catch((error: Error) => {
  console.error(error.message);
  process.exit(1);
});
