import { EnquiryForm } from "@/components/EnquiryForm";
import { EmergencyNote, PhoneLine } from "@/components/sections";
import { PageHero } from "@/components/ui";
import { getList, getT } from "@/lib/i18n";
import type { Locale } from "@/lib/routes";

export function AppointmentPage({ locale }: { locale: Locale }) {
  const t = getT(locale);
  return (
    <>
      <PageHero locale={locale} page="appointment" title={t("appointmentPage.title")} sub={t("appointmentPage.sub")} />
      <section className="bg-mist py-14 md:py-24">
        <div className="wrap grid gap-10 lg:grid-cols-[1.7fr_1fr] lg:gap-14">
          <div>
            <EnquiryForm kind="appointment" locale={locale} />
          </div>
          <aside className="space-y-9">
            <div>
              <p className="mb-2 font-semibold">{t("appointmentPage.preferCall")}</p>
              <PhoneLine locale={locale} />
            </div>
            <div>
              <h2 className="text-2xl">{t("appointmentPage.stepsTitle")}</h2>
              <ol className="mt-5 space-y-5">
                {getList(locale, "appointmentPage.steps").map((step) => (
                  <li key={step} className="relative border-l-2 border-green pl-6">{step}</li>
                ))}
              </ol>
            </div>
            <p className="text-muted">{t("appointmentPage.bring")}</p>
            <EmergencyNote locale={locale} />
          </aside>
        </div>
      </section>
    </>
  );
}
