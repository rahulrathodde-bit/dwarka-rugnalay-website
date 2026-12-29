/**
 * Every hospital fact that is not a translation lives here.
 * See docs/BEFORE-LAUNCH.md for what each `confirmed` flag is waiting for.
 */

/**
 * "review" (default): shows "To be confirmed" marks and tells search engines to stay away.
 * "live": set NEXT_PUBLIC_SITE_STAGE=live once the hospital has approved the content.
 */
export const isLive = process.env.NEXT_PUBLIC_SITE_STAGE === "live";

const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || (vercelHost ? `https://${vercelHost}` : "http://localhost:3000")
).replace(/\/$/, "");

/** Set to true when the hospital confirms the item. */
export const confirmed = {
  whatsapp: true,
  heartWording: false,
  registration: false,
  meningitis: false,
  /** Dr. Kadam's present post at another hospital, see docs. */
  harshadPost: false,
};
export type Fact = keyof typeof confirmed;

export const site = {
  /** Reception, 2026-12-25. Every call button dials this number. */
  phone: "+919309830092",
  phoneDisplay: "93098 30092",
  /** Second contact number, confirmed 2026-12-25. Listed with the contact details. */
  otherPhone: "+919822444355",
  otherPhoneDisplay: "98224 44355",
  /** Shown with the contact details, 2026-12-25. */
  email: "dwarkarugnalay@gmail.com",
  /** Patients choose either number, and both receive every enquiry alert. `number` has no "+". */
  whatsapp: [
    { number: "919309830092", display: "93098 30092" },
    { number: "919822444355", display: "98224 44355" },
  ],
  /** As printed on the hospital banner. */
  registration: "2021031516",
  /** Portrait under /public. An empty value shows a labelled placeholder. */
  doctorPhoto: "/images/dr-pavan-vishnu-chavhan.jpg",
  /** Google Maps → Share → Embed a map → the src address. Empty shows the address and a directions button. */
  mapEmbedUrl: process.env.NEXT_PUBLIC_MAP_EMBED_URL ?? "",
  /** Exact place link, given 2026-12-27. Every directions button opens it. */
  mapPlaceUrl: process.env.NEXT_PUBLIC_MAP_PLACE_URL || "https://goo.gl/maps/XrwizsCgZnt8QSw66?g_st=ac",
};

/** Doctors shown below the founder, in this order. `id` is the key in the locale files, `anchor` the place on the doctors page. */
export const otherDoctors = [
  { id: "sachin", anchor: "dr-sachin-g-chavhan", photo: "/images/dr-sachin-g-chavhan.jpg", latinName: "Dr. Sachin G. Chavhan" },
  { id: "ketan", anchor: "dr-ketan-s-rathod", photo: "/images/dr-ketan-s-rathod.jpg", latinName: "Dr. Ketan S. Rathod" },
  { id: "harshad", anchor: "dr-harshad-kadam", photo: "/images/dr-harshad-kadam.jpg", latinName: "Dr. Harshad Kadam" },
] as const;
export type OtherDoctorEntry = (typeof otherDoctors)[number];

export const telHref = `tel:${site.phone}`;
export const otherTelHref = `tel:${site.otherPhone}`;
export const directionsHref = site.mapPlaceUrl;
export const whatsappHref = (number: string, text = "") =>
  `https://wa.me/${number}${text && `?text=${encodeURIComponent(text)}`}`;

/**
 * How the forms reach the hospital. By default they open WhatsApp with the details written, and the
 * patient presses send. "server" posts them to /api/*, which needs a store or alert from .env.example.
 */
export const formsUseServer = process.env.NEXT_PUBLIC_FORM_DELIVERY === "server";

/** Unconfirmed WhatsApp numbers are never offered to patients on the live site. */
export const showWhatsapp = !isLive || confirmed.whatsapp;

export const facilityIds = [
  "icu", "special", "sharing", "monitor", "defibrillator", "glucometer", "ecg", "nebulizer", "oximeter",
] as const;
export type FacilityId = (typeof facilityIds)[number];

/** Treatment id → anchor on the treatments page. */
export const treatmentAnchors = {
  heart: "heart-disease",
  diabetes: "diabetes",
  paralysis: "paralysis",
  bp: "high-blood-pressure",
  poisoning: "poisoning",
  snake: "snake-bite",
  asthma: "asthma",
  kidney: "kidney-disorders",
  liver: "liver-diseases",
  meningitis: "meningitis",
} as const;
export type TreatmentId = keyof typeof treatmentAnchors;
export const treatmentIds = Object.keys(treatmentAnchors) as TreatmentId[];
export const urgentIds: TreatmentId[] = ["snake", "poisoning", "paralysis", "meningitis"];
export const ongoingIds = treatmentIds.filter((id) => !urgentIds.includes(id));

export const serviceIds = ["consult", "icu", "heart", "admission", "monitoring"] as const;
export type ServiceId = (typeof serviceIds)[number];
/** Offered in the quick form. Intensive care is left out: nobody should book that by form. */
export const bookableServiceIds = serviceIds.filter((id) => id !== "icu");
export const whyIds = ["care", "consult", "facilities", "access", "professional"] as const;
