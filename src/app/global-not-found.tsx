import type { Metadata } from "next";
import { getT } from "@/lib/i18n";
import { href, locales } from "@/lib/routes";
import { site, telHref } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = { title: "Page not found | Dwarka Rugnalay", robots: { index: false } };

/** An unknown address has no language, so the page answers in all three. */
export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body className="grid min-h-dvh place-items-center bg-mist">
        <main className="wrap max-w-2xl py-12">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/logo.png" alt="Dwarka Rugnalay" width={96} height={96} />
          {locales.map((locale, index) => {
            const t = getT(locale);
            const Heading = index ? "h2" : "h1";
            return (
              <section key={locale} lang={locale} className="mt-8 border-t border-line pt-6">
                <Heading className="text-3xl">{t("notFound.title")}</Heading>
                <p className="mt-2 text-muted">{t("notFound.body")}</p>
                <a href={href(locale, "home")} className="link">{t("notFound.home")}</a>
              </section>
            );
          })}
          <a href={telHref} className="btn btn-green mt-8">{site.phoneDisplay}</a>
        </main>
      </body>
    </html>
  );
}
