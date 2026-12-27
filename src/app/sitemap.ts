import type { MetadataRoute } from "next";
import { locales, pageKeys } from "@/lib/routes";
import { absolute, languageLinks } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return pageKeys.flatMap((page) =>
    locales.map((locale) => ({ url: absolute(locale, page), alternates: { languages: languageLinks(page) } })),
  );
}
