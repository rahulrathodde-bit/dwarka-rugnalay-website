export const locales = ["en", "hi", "mr"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export const localeNames: Record<Locale, string> = { en: "English", hi: "हिंदी", mr: "मराठी" };

export const isLocale = (value: string): value is Locale => (locales as readonly string[]).includes(value);

/** Page key → URL slug. The slug is the same in every language. */
export const slugs = {
  home: "",
  about: "about",
  doctor: "dr-pavan-vishnu-chavhan",
  services: "medical-services",
  treatments: "treatments",
  appointment: "book-appointment",
  contact: "contact",
} as const;
export type PageKey = keyof typeof slugs;
export const pageKeys = Object.keys(slugs) as PageKey[];

export function href(locale: Locale, page: PageKey, anchor?: string) {
  const path = [locale === defaultLocale ? "" : locale, slugs[page]].filter(Boolean).join("/");
  return `/${path}${anchor ? `#${anchor}` : ""}`;
}

/** Works for both the public URL ("/about") and the internal one ("/en/about"). */
export function pageFromPath(pathname: string): PageKey | undefined {
  const parts = pathname.split("/").filter(Boolean);
  if (parts[0] && isLocale(parts[0])) parts.shift();
  const slug = parts.join("/");
  return pageKeys.find((key) => slugs[key] === slug);
}
