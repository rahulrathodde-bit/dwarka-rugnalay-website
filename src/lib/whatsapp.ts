import type { Enquiry } from "./forms";
import type { Locale } from "./routes";

const dateText = (date: string, locale: Locale) =>
  new Intl.DateTimeFormat(`${locale}-IN`, { dateStyle: "full", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));

/** The message that WhatsApp opens with, in the language of the page. Empty answers are left out. */
export function enquiryText(enquiry: Enquiry, locale: Locale, t: (key: string) => string) {
  const lines: [label: string, value: string | null][] = [
    [t(enquiry.kind === "contact" ? "form.contactName" : "form.name"), enquiry.name],
    [t("form.mobile"), enquiry.mobile],
  ];
  if (enquiry.kind === "appointment")
    lines.push([t("form.age"), String(enquiry.age)], [t("form.gender"), t(`form.genderOptions.${enquiry.gender}`)]);
  if (enquiry.kind === "quick") lines.push([t("quick.service"), enquiry.service && t(`services.${enquiry.service}.name`)]);
  if (enquiry.kind !== "contact")
    lines.push(
      [t("form.date"), enquiry.date && dateText(enquiry.date, locale)],
      [t("form.time"), enquiry.time && t(`form.timeOptions.${enquiry.time}`)],
    );
  if (enquiry.kind === "appointment") lines.push([t("form.reason"), enquiry.reason]);
  if (enquiry.kind === "quick") lines.push([t("quick.message"), enquiry.message]);
  if (enquiry.kind === "contact") lines.push([t("form.message"), enquiry.message]);

  const heading = t(enquiry.kind === "contact" ? "form.whatsapp.messageHeading" : "form.whatsapp.requestHeading");
  return [`*${heading}*`, "", ...lines.filter(([, value]) => value).map(([label, value]) => `${label}: ${value}`)].join("\n");
}
