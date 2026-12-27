import assert from "node:assert/strict";
import { test } from "node:test";
import { validateContact } from "../src/lib/forms";
import { activeChannels, type Channel } from "../src/server/channels";
import { handleEnquiry } from "../src/server/enquiries";

let address = 0;
const request = (body: unknown, headers: Record<string, string> = {}) =>
  new Request("http://site.test/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json", host: "site.test", "x-forwarded-for": `10.0.0.${++address}`, ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
const good = { name: "Test Patient", mobile: "9876543210", message: "Hello there", consent: "on" };
const works: Channel = { name: "works", role: "store", send: async () => {} };
const breaks: Channel = { name: "breaks", role: "store", send: async () => { throw new Error("down"); } };
const run = async (body: unknown, channels: Channel[], headers = {}) => {
  const response = await handleEnquiry(request(body, headers), validateContact, channels);
  return { code: response.status, ...(await response.json()) };
};

test("without a channel the request fails and is never received", async () => {
  assert.deepEqual(await run(good, []), { code: 503, status: "failed" });
});
test("received only when at least one channel accepted it", async (t) => {
  t.mock.method(console, "error", () => {});
  assert.equal((await run(good, [breaks])).code, 502);
  const partial = await run(good, [breaks, works]);
  assert.equal(partial.status, "received");
  assert.match(partial.reference, /^DR-\d{6}-[A-Z2-9]{5}$/);
});
test("a stored request counts even if the alert fails, but not the other way round", async (t) => {
  t.mock.method(console, "error", () => {});
  const alert: Channel = { name: "alert", role: "notify", send: t.mock.fn(async () => {}) };
  assert.equal((await run(good, [works, { ...breaks, role: "notify" }])).status, "received");
  assert.equal((await run(good, [breaks, alert])).code, 502);
  assert.equal((alert.send as unknown as { mock: { callCount(): number } }).mock.callCount(), 0);
});
test("bad input is refused", async () => {
  assert.equal((await run({ ...good, mobile: "123" }, [works])).code, 422);
  assert.equal((await run({ ...good, elapsed: 300 }, [works])).code, 400);
  assert.equal((await run("{", [works])).code, 400);
  assert.equal((await run({ ...good, website: "spam" }, [works])).code, 400);
  assert.equal((await run("x".repeat(9000), [works])).code, 413);
  assert.equal((await run(good, [works], { origin: "https://other.test" })).code, 403);
});
test("repeated requests from one address are limited", async () => {
  const codes: number[] = [];
  for (let i = 0; i < 11; i++) codes.push((await run(good, [works], { "x-forwarded-for": "10.9.9.9" })).code);
  assert.equal(codes[9], 200);
  assert.equal(codes[10], 429);
});
test("channels need all of their settings", () => {
  assert.equal(activeChannels({}).length, 0);
  assert.equal(activeChannels({ N8N_WEBHOOK_URL: "https://x.test" }).length, 0);
  assert.deepEqual(activeChannels({ N8N_WEBHOOK_URL: "https://x.test", N8N_WEBHOOK_SECRET: "s", HMS_API_URL: "https://y.test", HMS_API_TOKEN: "t" }).map((c) => c.name), ["n8n", "hms"]);
});

test("every request alerts both WhatsApp numbers, even when one of them fails", async () => {
  const env = { WHATSAPP_API_VERSION: "v1", WHATSAPP_PHONE_NUMBER_ID: "1", WHATSAPP_ACCESS_TOKEN: "t", WHATSAPP_TEMPLATE: "alert" };
  const sent: string[] = [];
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (_url, init) => {
    const { to } = JSON.parse(String(init?.body));
    sent.push(to);
    return new Response("{}", { status: to === "919309830092" ? 500 : 200 });
  };
  try {
    const response = await handleEnquiry(request(good), validateContact, [works, ...activeChannels(env)]);
    assert.equal(response.status, 200);
    assert.deepEqual(sent.sort(), ["919309830092", "919822444355"]);
  } finally {
    globalThis.fetch = realFetch;
  }
});
