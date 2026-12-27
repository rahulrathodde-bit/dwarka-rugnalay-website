import assert from "node:assert/strict";
import { test } from "node:test";
import { indiaDate, validateContact, validateQuick } from "../src/lib/forms";
import { getT } from "../src/lib/i18n";
import { locales } from "../src/lib/routes";
import { site, whatsappHref } from "../src/lib/site";
import { enquiryText } from "../src/lib/whatsapp";

test("the WhatsApp message holds every answer, leaves out empty ones, and survives the link", () => {
  const checked = validateQuick({ name: "सुनीता & Pawar", mobile: "+91 98765 43210", consent: "on", date: indiaDate(3), time: "morning", message: "Fever #2?" });
  assert.ok(checked.ok);
  for (const locale of locales) {
    const text = enquiryText(checked.data, locale, getT(locale));
    for (const part of ["सुनीता & Pawar", "9876543210", "Fever #2?", getT(locale)("form.timeOptions.morning")]) assert.ok(text.includes(part), part);
    assert.ok(!text.includes(getT(locale)("quick.service")), "empty service is left out");
    assert.doesNotMatch(text, /form\.|quick\.|null|undefined/);
    const url = new URL(whatsappHref(site.whatsapp[1].number, text));
    assert.equal(url.pathname, "/919822444355");
    assert.equal(url.searchParams.get("text"), text);
  }
});

test("the longest message still makes a link of a safe length", () => {
  const checked = validateContact({ name: "अ".repeat(80), mobile: "9876543210", consent: "on", message: "अ".repeat(500) });
  assert.ok(checked.ok);
  assert.ok(whatsappHref(site.whatsapp[0].number, enquiryText(checked.data, "mr", getT("mr"))).length < 7_000);
});
