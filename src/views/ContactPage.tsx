import { MapPin } from "lucide-react";
import { EnquiryForm } from "@/components/EnquiryForm";
import { WhatsAppIcon } from "@/components/Icons";
import { EmailLine, EmergencyNote, OtherPhone, PhoneLine } from "@/components/sections";
import { BookButton, CallButton, DirectionsButton, MapPanel, PageHero, Pending, Words } from "@/components/ui";
import { WhatsAppLink } from "@/components/WhatsApp";
import { getT } from "@/lib/i18n";
import type { Locale } from "@/lib/routes";
import { showWhatsapp, site } from "@/lib/site";

export function ContactPage({ locale }: { locale: Locale }) {
  const t = getT(locale);
  return (
    <>
      <PageHero locale={locale} page="contact" title={t("contactPage.title")} sub={t("contactPage.sub")} />
      <section className="section">
        <div className="wrap grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 data-reveal="words"><Words text={t("hospital.name")} /></h2>
            <div className="mt-6"><PhoneLine locale={locale} /></div>
            <OtherPhone locale={locale} className="mt-2" />
            <EmailLine locale={locale} />
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <CallButton locale={locale} className="btn-green" />
              {showWhatsapp && (
                <span className="inline-flex items-center"><WhatsAppLink className="btn btn-line"><WhatsAppIcon /> {t("ui.cta.whatsapp")}</WhatsAppLink><Pending locale={locale} fact="whatsapp" /></span>
              )}
              <BookButton locale={locale} className="btn-line" />
            </div>
            <h3 className="mt-10 flex items-center gap-2 text-deep"><MapPin size={21} className="text-green" aria-hidden /> {t("contactPage.addressTitle")}</h3>
            <p className="mt-2 text-lg">{t("hospital.name")}, {t("hospital.address")}</p>
            {site.mapEmbedUrl && <div className="mt-5"><DirectionsButton locale={locale} /></div>}
            <div className="mt-9"><EmergencyNote locale={locale} /></div>
          </div>
          <div data-reveal="" className="rounded-card bg-mint p-2.5"><MapPanel locale={locale} /></div>
        </div>
      </section>
      <section className="section bg-mist">
        <div className="wrap grid gap-8 lg:grid-cols-[1fr_1.7fr] lg:gap-16">
          <div>
            <h2 data-reveal="words"><Words text={t("contactPage.formTitle")} /></h2>
            <p className="mt-3 text-lg text-muted">{t("contactPage.formSub")}</p>
          </div>
          <div>
            <EnquiryForm kind="contact" locale={locale} />
          </div>
        </div>
      </section>
    </>
  );
}
