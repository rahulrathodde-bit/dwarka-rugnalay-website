import type { ReactNode } from "react";
import { clientResources, getT } from "@/lib/i18n";
import type { Locale } from "@/lib/routes";
import { isLive, showWhatsapp } from "@/lib/site";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { I18nProvider } from "./I18nProvider";
import { Motion } from "./Motion";
import { QuickAppointment } from "./QuickAppointment";
import { QuickContact } from "./QuickContact";
import { WhatsAppChooser } from "./WhatsApp";

/** Everything around the page content, shared by all pages. */
export function Shell({ locale, children }: { locale: Locale; children: ReactNode }) {
  const t = getT(locale);
  return (
    <I18nProvider locale={locale} resources={clientResources(locale)}>
      <a href="#main" className="sr-only z-50 rounded-full bg-gold px-5 py-3 font-semibold focus:not-sr-only focus:fixed focus:top-3 focus:left-3">{t("ui.skip")}</a>
      {!isLive && <aside className="bg-gold-light px-4 py-1.5 text-center text-[0.875rem] leading-snug text-ink">{t("ui.review.bar")}</aside>}
      <Header locale={locale} />
      <main id="main" tabIndex={-1} className="outline-none">{children}</main>
      <Footer locale={locale} />
      <Motion />
      <QuickContact locale={locale} />
      <QuickAppointment locale={locale} />
      {showWhatsapp && <WhatsAppChooser />}
    </I18nProvider>
  );
}
