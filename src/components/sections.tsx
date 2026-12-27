import { Phone, TriangleAlert } from "lucide-react";
import { getList, getT } from "@/lib/i18n";
import type { Locale } from "@/lib/routes";
import { otherTelHref, site, telHref, type FacilityId } from "@/lib/site";
import { facilityIcons } from "./Icons";
import { BookButton, DirectionsButton, MapPanel, order, Pulse, Words } from "./ui";

export function EmergencyNote({ locale }: { locale: Locale }) {
  return (
    <p className="flex items-start gap-3 rounded-card bg-alert-soft px-5 py-4 font-medium text-alert">
      <TriangleAlert size={22} className="mt-0.5 flex-none" aria-hidden />
      {getT(locale)("hospital.emergency")}
    </p>
  );
}

/** Dr. Chavhan's introduction in the first person, as supplied by the hospital. */
export function DoctorWords({ locale }: { locale: Locale }) {
  const t = getT(locale);
  return (
    <div className="space-y-4 text-muted">
      <figure className="pb-3">
        <blockquote className="text-4xl leading-tight font-medium tracking-tight text-balance text-green md:text-6xl">“{t("doctor.motto")}”</blockquote>
        <figcaption className="mt-2">{t("doctor.mottoLabel")}</figcaption>
      </figure>
      {getList(locale, "doctor.words").map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
    </div>
  );
}

/** `short` is for the homepage: phones get the first six, without descriptions. */
export function FacilityTiles({ locale, ids, short = false }: { locale: Locale; ids: readonly FacilityId[]; short?: boolean }) {
  const t = getT(locale);
  return (
    <ul className={`grid gap-x-10 sm:grid-cols-2 sm:gap-y-14 lg:grid-cols-3 lg:gap-x-16 lg:gap-y-20 ${short ? "grid-cols-2 gap-y-9" : "gap-y-10"}`}>
      {ids.map((id, index) => {
        const Glyph = facilityIcons[id];
        return (
          <li key={id} data-reveal="" style={order(index % 3)} className={`${short && index > 5 ? "max-sm:hidden" : ""} group`}>
            <Glyph size={44} strokeWidth={1.15} className="text-green transition-transform duration-700 ease-calm group-hover:-translate-y-1.5" aria-hidden />
            <h3 className="mt-4 text-deep sm:mt-6 sm:text-2xl sm:font-medium sm:tracking-tight">{t(`facilities.${id}.name`)}</h3>
            <p className={`mt-1.5 max-w-xs text-muted ${short ? "max-sm:hidden" : ""}`}>{t(`facilities.${id}.desc`)}</p>
          </li>
        );
      })}
    </ul>
  );
}

/** The phone number set large: the one thing most visitors come for. */
export function PhoneLine({ locale, light = false }: { locale: Locale; light?: boolean }) {
  return (
    <a href={telHref} className="group inline-flex flex-col">
      <span className={light ? "text-white/80" : "text-muted"}>{getT(locale)("hospital.phoneLabel")}</span>
      <span className={`flex items-center gap-3 text-[2.6rem] leading-tight font-medium tracking-tight whitespace-nowrap lining-nums underline-offset-8 group-hover:underline md:text-6xl ${light ? "text-white" : "text-deep"}`}>
        {site.phoneDisplay}
      </span>
    </a>
  );
}

/** The second number, smaller, for the places that list full contact details. */
export function OtherPhone({ locale, className = "" }: { locale: Locale; className?: string }) {
  return (
    <p className={className}>
      {getT(locale)("hospital.otherPhoneLabel")}:{" "}
      <a href={otherTelHref} className="inline-block py-1.5 font-semibold whitespace-nowrap lining-nums underline-offset-4 hover:underline">{site.otherPhoneDisplay}</a>
    </p>
  );
}

export function EmailLine({ locale, className = "" }: { locale: Locale; className?: string }) {
  return (
    <p className={className}>
      {getT(locale)("hospital.emailLabel")}:{" "}
      <a href={`mailto:${site.email}`} className="inline-block py-1.5 font-semibold break-all underline-offset-4 hover:underline">{site.email}</a>
    </p>
  );
}

export function ContactBand({ locale }: { locale: Locale }) {
  const t = getT(locale);
  return (
    <section className="soft grid lg:grid-cols-[1.1fr_1fr]">
      <div className="edge py-16 md:py-24 lg:py-36">
        <h2 data-reveal="words"><Words text={t("home.contactTitle")} /></h2>
        <div data-reveal="">
          <div className="mt-10"><PhoneLine locale={locale} /></div>
          <OtherPhone locale={locale} className="mt-4" />
          <EmailLine locale={locale} />
          <p className="mt-6 text-lg">
            <span className="block text-base text-muted">{t("hospital.locationLabel")}</span>
            {t("hospital.name")}, {t("hospital.address")}
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <a href={telHref} className="btn btn-green"><Phone size={19} aria-hidden /> {t("ui.cta.call")}</a>
            <BookButton locale={locale} className="bg-white text-green hover:bg-mint" />
            {/* Without a live map, the map area holds this button. */}
            {site.mapEmbedUrl && <DirectionsButton locale={locale} className="bg-white text-green hover:bg-mint" />}
          </div>
        </div>
      </div>
      <div className="px-[clamp(1.125rem,4vw,2.5rem)] pb-16 lg:pl-0 lg:py-10 lg:pr-10"><MapPanel locale={locale} /></div>
    </section>
  );
}

export function CtaBand({ locale, title, body }: { locale: Locale; title: string; body: string }) {
  return (
    <section className="relative overflow-hidden bg-green text-white">
      <Pulse className="absolute inset-x-0 bottom-0 h-28 w-full lg:h-auto text-white/20" />
      <div className="wrap relative flex flex-col items-start gap-12 pt-20 pb-32 lg:flex-row lg:items-end lg:justify-between lg:pt-32 lg:pb-44">
        <div className="max-w-2xl">
          <h2 data-reveal="words" className="text-white"><Words text={title} /></h2>
          <p data-reveal="" className="mt-5 text-xl text-white/90">{body}</p>
          <div data-reveal="" style={order(1)} className="mt-8"><BookButton locale={locale} className="bg-white text-green hover:bg-mint" /></div>
        </div>
        <div data-reveal="" style={order(2)}><PhoneLine locale={locale} light /></div>
      </div>
    </section>
  );
}
