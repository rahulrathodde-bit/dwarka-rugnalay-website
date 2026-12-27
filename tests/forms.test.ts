import assert from "node:assert/strict";
import { test } from "node:test";
import { indiaDate, normaliseMobile, validateAppointment, validateContact, validateQuick } from "../src/lib/forms";

const now = new Date("2026-12-25T20:00:00Z"); // already 26 December in India
const good = {
  name: "Test Patient", mobile: "98765 43210", age: "42", gender: "female", date: "2026-12-26",
  time: "morning", reason: "Fever for two days", language: "mr", consent: "on",
};

test("mobile numbers", () => {
  for (const value of ["9876543210", "+91 98765 43210", "09876543210", "919876543210", "९८७६५४३२१०"])
    assert.equal(normaliseMobile(value), "9876543210");
  for (const value of ["1234567890", "98765", "98765432101", "", "abcdefghij"]) assert.equal(normaliseMobile(value), null);
});

test("dates use the calendar in India", () => {
  assert.equal(indiaDate(0, now), "2026-12-26");
  const dateError = (date: string) => {
    const result = validateAppointment({ ...good, date }, now);
    return result.ok ? null : result.errors.date;
  };
  assert.equal(dateError("2026-12-26"), null);
  assert.equal(dateError("2026-12-25"), "dateInvalid");
  assert.equal(dateError("2027-02-30"), "dateInvalid");
  assert.equal(dateError("2027-06-01"), "dateInvalid");
});

test("a complete request is accepted and cleaned", () => {
  const result = validateAppointment({ ...good, age: "४२", extra: "x" }, now);
  assert.ok(result.ok);
  assert.equal(result.data.mobile, "9876543210");
  assert.equal(result.data.age, 42);
  assert.ok(!("extra" in result.data));
});

test("an empty request reports every field", () => {
  const result = validateAppointment({}, now);
  assert.ok(!result.ok);
  assert.deepEqual(Object.keys(result.errors).sort(), ["age", "consent", "date", "gender", "language", "mobile", "name", "reason", "time"]);
});

test("newborn age 0 is valid, 121 is not", () => {
  assert.ok(validateAppointment({ ...good, age: "0" }, now).ok);
  assert.ok(!validateAppointment({ ...good, age: "121" }, now).ok);
});

test("contact message", () => {
  assert.ok(validateContact({ name: "अ ब", mobile: "9876543210", message: "नमस्कार", consent: "on" }).ok);
  assert.ok(!validateContact({ name: "A B", mobile: "9876543210", message: "Hello" }).ok);
});

test("quick request needs only name and mobile, and drops unknown services", () => {
  const result = validateQuick({ name: "Test Patient", mobile: "9876543210", consent: "on", service: "surgery" }, now);
  assert.ok(result.ok);
  assert.deepEqual(result.data, {
    kind: "quick", name: "Test Patient", mobile: "9876543210", service: null, date: null, time: null, message: null, language: "en",
  });
  assert.ok(!validateQuick({ name: "Test Patient", mobile: "98765", consent: "on" }, now).ok);
  assert.ok(!validateQuick({ name: "Test Patient", mobile: "9876543210", consent: "on", date: "2020-01-01" }, now).ok);
});
