import type { Metadata } from "next";
import { getList, getT } from "./i18n";
import { defaultLocale, href, isLocale, locales, type Locale, type PageKey } from "./routes";
import { confirmed, isLive, otherDoctors, site, siteUrl } from "./site";

export const absolute = (locale: Locale, page: PageKey) => {
  const path = href(locale, page);
  return path === "/" ? siteUrl : siteUrl + path;
};

export const languageLinks = (page: PageKey) => ({
  ...Object.fromEntries(locales.map((locale) => [`${locale}-IN`, absolute(locale, page)])),
  "x-default": absolute(defaultLocale, page),
});

type Params = { params: Promise<{ lang: string }> };

export async function readLocale({ params }: Params): Promise<Locale> {
  const { lang } = await params;
  return isLocale(lang) ? lang : defaultLocale;
}

export const pageMetadata = (page: PageKey) => async (props: Params): Promise<Metadata> => {
  const locale = await readLocale(props);
  const t = getT(locale);
  const title = t(`seo.${page}.title`);
  const description = t(`seo.${page}.desc`);
  const url = absolute(locale, page);
  const image = { url: "/images/share.png", width: 1200, height: 630, alt: t("hospital.name") };
  return {
    metadataBase: new URL(siteUrl),
    title,
    description,
    alternates: { canonical: url, languages: languageLinks(page) },
    openGraph: { type: "website", siteName: t("hospital.name"), title, description, url, locale: `${locale}_IN`, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
    robots: isLive ? { index: true, follow: true } : { index: false, follow: false },
    verification: { google: process.env.GOOGLE_SITE_VERIFICATION },
    formatDetection: { telephone: false },
  };
};

/** Structured data. Only confirmed facts go in: no hours, coordinates or ratings until known. */
export function StructuredData({ locale, page }: { locale: Locale; page: PageKey }) {
  const t = getT(locale);
  const hospitalId = `${siteUrl}/#hospital`;
  const doctorId = `${siteUrl}/#doctor`;
  const address = {
    "@type": "PostalAddress",
    streetAddress: t("hospital.landmark"),
    addressLocality: "Pusad",
    addressRegion: "Maharashtra",
    addressCountry: "IN",
  };
  const graph: object[] = [
    {
      "@type": ["MedicalOrganization", "LocalBusiness"],
      "@id": hospitalId,
      name: t("hospital.name"),
      alternateName: ["Dwarka Rugnalay", "Dwarka Hospital Pusad", "द्वारका रुग्णालय"],
      url: absolute(locale, "home"),
      logo: `${siteUrl}/images/logo.png`,
      image: `${siteUrl}/images/share.png`,
      telephone: site.phone,
      email: site.email,
      address,
      areaServed: ["Pusad", "Yavatmal"],
      founder: {
        "@type": "Person",
        name: t("doctor.name"),
        jobTitle: t("doctor.role"),
        hasCredential: getList<{ name: string }>(locale, "profile.qualifications").map(({ name }) => ({
          "@type": "EducationalOccupationalCredential",
          name,
        })),
        ...(confirmed.registration && { identifier: site.registration }),
      },
    },
    {
      "@type": "Physician",
      "@id": doctorId,
      name: t("doctor.name"),
      alternateName: "Dr. Pavan Vishnu Chavhan",
      description: `${t("doctor.degrees")}. ${t("doctor.role")}`,
      url: absolute(locale, "doctor"),
      telephone: site.phone,
      address,
      parentOrganization: { "@id": hospitalId },
      ...(site.doctorPhoto && { image: siteUrl + site.doctorPhoto }),
    },
  ];
  if (page === "home" || page === "doctor")
    for (const { id, anchor, photo, latinName } of otherDoctors)
      graph.push({
        "@type": "Person",
        "@id": `${siteUrl}/#${anchor}`,
        name: t(`${id}.name`),
        alternateName: latinName,
        description: getList(locale, `${id}.words`)[0],
        url: siteUrl + href(locale, "doctor", anchor),
        image: siteUrl + photo,
        affiliation: { "@id": hospitalId },
        ...(id !== "harshad" && { knowsAbout: getList(locale, `${id}.focus`) }), // there it lists earlier posts
        hasCredential: getList<{ name: string }>(locale, `${id}.qualifications`).map(({ name }) => ({
          "@type": "EducationalOccupationalCredential",
          name,
        })),
      });
  if (page === "home")
    graph.push({ "@type": "WebSite", url: absolute(locale, "home"), name: t("hospital.name"), inLanguage: `${locale}-IN`, publisher: { "@id": hospitalId } });
  else
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: (["home", page] as PageKey[]).map((key, index) => ({
        "@type": "ListItem", position: index + 1, name: t(`ui.nav.${key}`), item: absolute(locale, key),
      })),
    });
  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
