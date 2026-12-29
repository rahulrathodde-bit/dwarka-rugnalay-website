import { Check, GraduationCap, Phone, TriangleAlert } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { getList, getT } from "@/lib/i18n";
import { href, type Locale } from "@/lib/routes";
import { otherDoctors, otherTelHref, site, telHref, type FacilityId, type OtherDoctorEntry } from "@/lib/site";
import { facilityIcons } from "./Icons";
import { BookButton, CallButton, DirectionsButton, MapPanel, order, Pending, Pulse, Words } from "./ui";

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

/** A doctor below the founder, with the text supplied by the hospital. */
export function OtherDoctor({ locale, doctor }: { locale: Locale; doctor: OtherDoctorEntry }) {
  const t = getT(locale);
  const { id, photo } = doctor;
  const words = getList(locale, `${id}.words`);
  return (
    <div className="grid gap-10 md:grid-cols-[2fr_3fr] md:gap-12 lg:grid-cols-[5fr_7fr] lg:gap-24">
      <div data-reveal="" className="md:sticky md:top-28 md:self-start">
        <div className="relative aspect-[4/5] overflow-hidden rounded-card bg-mint">
          <Image src={photo} alt={t(`${id}.photoAlt`)} fill sizes="(min-width: 1024px) 500px, (min-width: 768px) 40vw, 100vw" className="object-cover object-[52%_0%]" />
        </div>
      </div>
      <div>
        <h2 data-reveal="words"><Words text={t(`${id}.name`)} /></h2>
        <p data-reveal="" className="mt-4 text-xl font-semibold text-green">{t(`${id}.degrees`)}</p>
        <div data-reveal="" className="mt-7 space-y-5 text-lg text-muted">
          <p className="text-2xl leading-snug text-deep">{words[0]}</p>
          {words.slice(1).map((paragraph, index) => <p key={paragraph}>{paragraph}{id === "harshad" && index === 0 && <Pending locale={locale} fact="harshadPost" />}</p>)}
        </div>
            {id !== "harshad" && <blockquote data-reveal="" className="mt-10 text-3xl leading-tight font-medium tracking-tight text-balance text-green md:text-4xl">“{t(`${id}.motto`)}”</blockquote>}
            <h3 data-reveal="" className="mt-14 text-2xl font-medium tracking-tight text-deep">{t(`${id}.focusTitle`)}</h3>
            <ul className="mt-5 border-t border-line text-lg">
              {getList(locale, `${id}.focus`).map((item) => (
                <li key={item} data-reveal="" className="flex gap-4 border-b border-line py-4"><Check size={22} strokeWidth={1.8} className="mt-1 flex-none text-green" aria-hidden /> {item}</li>
              ))}
            </ul>
            <h3 data-reveal="" className="mt-14 text-2xl font-medium tracking-tight text-deep">{t("profile.qualificationsTitle")}</h3>
            <ul data-reveal="" className="mt-5 space-y-5">
              {getList<{ name: string; desc?: string }>(locale, `${id}.qualifications`).map((item) => (
                <li key={item.name} className="flex gap-4">
                  <GraduationCap size={26} strokeWidth={1.6} className="mt-0.5 flex-none text-green" aria-hidden />
                  <span><span className="block font-semibold">{item.name}</span>{item.desc && <span className="text-muted">{item.desc}</span>}</span>
                </li>
              ))}
            </ul>
            {id === "sachin" && <p data-reveal="" className="mt-12 text-xl font-semibold text-deep">{t("sachin.tagline")}</p>}
        <div data-reveal="" className="mt-9 flex flex-wrap gap-3">
          <BookButton locale={locale} />
          <CallButton locale={locale} />
        </div>
      </div>
    </div>
  );
}

/** The same doctors on the homepage: portrait, degrees and one paragraph each. */
export function OtherDoctorCards({ locale }: { locale: Locale }) {
  const t = getT(locale);
  return (
    <div className="swipe flex snap-x snap-mandatory scroll-px-[clamp(1.125rem,4vw,2.5rem)] gap-5 overflow-x-auto px-[clamp(1.125rem,4vw,2.5rem)] lg:mx-auto lg:grid lg:max-w-(--container-page) lg:grid-cols-3 lg:gap-10 lg:overflow-visible">
      {otherDoctors.map(({ id, anchor, photo }) => (
        <article key={id} className="flex w-[80%] flex-none snap-start flex-col items-start sm:w-[45%] lg:w-auto">
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-card bg-mint">
            <Image src={photo} alt={t(`${id}.photoAlt`)} fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 45vw, 80vw" className="object-cover object-[52%_0%]" />
          </div>
          <h3 className="mt-7 text-3xl font-medium tracking-tight text-deep">{t(`${id}.name`)}</h3>
          <p className="mt-2 text-lg font-semibold text-green">{t(`${id}.degrees`)}</p>
          <p className="mt-4 mb-6 text-lg text-muted">{getList(locale, `${id}.words`)[0]}</p>
          <Link href={href(locale, "doctor", anchor)} className="btn btn-line mt-auto" aria-label={`${t("ui.cta.profile")}: ${t(`${id}.name`)}`}>{t("ui.cta.profile")}</Link>
        </article>
      ))}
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
