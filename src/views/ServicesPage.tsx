import { serviceIcons } from "@/components/Icons";
import { CtaBand, FacilityTiles } from "@/components/sections";
import { order, PageHero, Pending, Words } from "@/components/ui";
import { getT } from "@/lib/i18n";
import type { Locale } from "@/lib/routes";
import { facilityIds, serviceIds } from "@/lib/site";

export function ServicesPage({ locale }: { locale: Locale }) {
  const t = getT(locale);
  return (
    <>
      <PageHero locale={locale} page="services" title={t("servicesPage.title")} sub={t("servicesPage.sub")} image={{ src: "/images/patient-monitor.jpg", alt: t("home.monitorAlt"), position: "object-[40%_35%]" }} />
      <section className="section">
        <div className="wrap">
          <h2 className="mb-12 md:mb-16" data-reveal="words"><Words text={t("servicesPage.roomsTitle")} /></h2>
          <FacilityTiles locale={locale} ids={facilityIds.slice(0, 3)} />
          <h2 className="mt-24 mb-12 lg:mt-36 md:mb-16" data-reveal="words"><Words text={t("servicesPage.equipmentTitle")} /></h2>
          <FacilityTiles locale={locale} ids={facilityIds.slice(3)} />
        </div>
      </section>
      <section className="section bg-mist">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
          <h2 data-reveal="words" className="lg:sticky lg:top-32 lg:self-start"><Words text={t("servicesPage.servicesTitle")} /></h2>
          <ul className="border-t border-line">
            {serviceIds.map((id, index) => {
              const Glyph = serviceIcons[id];
              return (
                <li key={id} data-reveal="" style={order(index % 2)} className="flex gap-6 border-b border-line py-8 md:gap-9">
                  <Glyph size={40} strokeWidth={1.15} className="flex-none text-green" aria-hidden />
                  <div>
                    <h3 className="text-2xl font-medium tracking-tight text-deep md:text-3xl">{t(`services.${id}.name`)}{id === "heart" && <Pending locale={locale} fact="heartWording" />}</h3>
                    <p className="mt-2 text-lg text-muted">{t(`services.${id}.desc`)}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
      <CtaBand locale={locale} title={t("ui.cta.contact")} body={t("servicesPage.note")} />
    </>
  );
}
