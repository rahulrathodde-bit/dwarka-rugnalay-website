import { Info, TriangleAlert } from "lucide-react";
import { treatmentIcons } from "@/components/Icons";
import { CtaBand } from "@/components/sections";
import { PageHero, Pending, SectionHead, TileIcon, Words } from "@/components/ui";
import { getList, getT } from "@/lib/i18n";
import type { Locale } from "@/lib/routes";
import { ongoingIds, treatmentAnchors, urgentIds, type TreatmentId } from "@/lib/site";

export function TreatmentsPage({ locale }: { locale: Locale }) {
  const t = getT(locale);
  return (
    <>
      <PageHero locale={locale} page="treatments" title={t("treatmentsPage.title")} sub={t("treatmentsPage.sub")} image={{ src: "/images/blood-pressure.jpg", alt: t("home.bpAlt") }} />

      <section className="section bg-alert-soft">
        <div className="wrap">
          <div className="mb-10 max-w-3xl">
            <TriangleAlert size={44} strokeWidth={1.3} className="mb-6 text-alert" aria-hidden />
            <h2 data-reveal="words" className="text-alert"><Words text={t("treatmentsPage.urgentTitle")} /></h2>
            <p data-reveal="" className="mt-5 text-xl">{t("treatmentsPage.urgentSub")}</p>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            {urgentIds.map((id) => <Treatment key={id} id={id} locale={locale} urgent />)}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <SectionHead title={t("treatmentsPage.ongoingTitle")} sub={t("treatmentsPage.ongoingSub")} />
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {ongoingIds.map((id) => <Treatment key={id} id={id} locale={locale} />)}
          </div>
          <p data-reveal="" className="mt-10 flex items-start gap-3 rounded-card bg-mint px-6 py-5 text-lg">
            <Info size={22} className="mt-1 flex-none text-green" aria-hidden /> {t("footer.disclaimer")}
          </p>
        </div>
      </section>

      <CtaBand locale={locale} title={t("profile.consultTitle")} body={t("profile.consultBody")} />
    </>
  );
}

function Treatment({ id, locale, urgent = false }: { id: TreatmentId; locale: Locale; urgent?: boolean }) {
  const t = getT(locale);
  // Meningitis lists warning signs; the other emergencies list first steps.
  const listTitle = urgent && id !== "meningitis" ? "treatmentsPage.do" : "treatmentsPage.see";
  return (
    <article id={treatmentAnchors[id]} data-reveal="" className={`rounded-card p-6 target:ring-3 target:ring-gold md:p-9 ${urgent ? "bg-white" : "bg-mist"}`}>
      <div className="flex items-center gap-4">
        <TileIcon icon={treatmentIcons[id]} tone={urgent ? "alert" : "white"} />
        <h3 className="text-2xl font-medium tracking-tight text-deep">{t(`treatments.${id}.name`)}{id === "meningitis" && <Pending locale={locale} fact="meningitis" />}</h3>
      </div>
      <p className="mt-4 text-muted">{t(`treatments.${id}.desc`)}</p>
      <p className={`mt-5 font-semibold ${urgent ? "text-alert" : "text-green"}`}>{t(listTitle)}</p>
      <ul className="mt-2 space-y-1.5">
        {getList(locale, `treatments.${id}.signs`).map((sign) => (
          <li key={sign} className={`relative pl-5 before:absolute before:top-[0.65em] before:left-0 before:size-1.5 before:rounded-full ${urgent ? "before:bg-alert" : "before:bg-green"}`}>{sign}</li>
        ))}
      </ul>
    </article>
  );
}
