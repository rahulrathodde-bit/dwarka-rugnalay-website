import { ArrowRight, ArrowUpRight, CalendarCheck, MapPin, Phone, Plus, TriangleAlert } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Finder, type FinderItem } from "@/components/Finder";
import { facilityIcons, treatmentIcons, WhatsAppIcon, whyIcons } from "@/components/Icons";
import { ContactBand, FacilityTiles, OtherDoctorCards } from "@/components/sections";
import { ServiceStage } from "@/components/ServiceStage";
import { BookButton, CallButton, DoctorCutout, MoreLink, order, Pending, Pulse, SectionHead, Words } from "@/components/ui";
import { WhatsAppLink } from "@/components/WhatsApp";
import { getList, getT } from "@/lib/i18n";
import { href, type Locale } from "@/lib/routes";
import { directionsHref, facilityIds, ongoingIds, otherDoctors, serviceIds, showWhatsapp, site, telHref, treatmentAnchors, treatmentIds, urgentIds, whyIds, type ServiceId } from "@/lib/site";

/** Stock photographs. Rooms get none, because a stock room would look like the hospital's own. */
const servicePhotos: Partial<Record<ServiceId, { src: string; alt: string; position?: string }>> = {
  consult: { src: "/images/consultation.jpg", alt: "about.imageAlt", position: "object-[30%_50%]" },
  icu: { src: "/images/patient-monitor.jpg", alt: "home.monitorAlt", position: "object-[50%_45%] scale-[1.07]" },
  heart: { src: "/images/ecg.jpg", alt: "home.ecgAlt" },
  monitoring: { src: "/images/blood-pressure.jpg", alt: "home.bpAlt" },
};

function finderItems(locale: Locale): FinderItem[] {
  const t = getT(locale);
  return [
    ...treatmentIds.map((id) => ({
      label: t(`treatments.${id}.name`), group: t("home.groups.treatment"), href: href(locale, "treatments", treatmentAnchors[id]),
      words: [t(`treatments.${id}.desc`), ...getList(locale, `treatments.${id}.signs`)].join(" "),
    })),
    { label: t("doctor.name"), group: t("home.groups.doctor"), href: href(locale, "doctor"), words: [t("doctor.degrees"), ...getList(locale, "profile.expertise")].join(" ") },
    ...otherDoctors.map(({ id, anchor }) => ({ label: t(`${id}.name`), group: t("home.groups.doctor"), href: href(locale, "doctor", anchor), words: [t(`${id}.degrees`), ...getList(locale, `${id}.focus`)].join(" ") })),
    ...serviceIds.map((id) => ({ label: t(`services.${id}.name`), group: t("home.groups.service"), href: href(locale, "services"), words: t(`services.${id}.desc`) })),
    ...facilityIds.map((id) => ({ label: t(`facilities.${id}.name`), group: t("home.groups.facility"), href: href(locale, "services"), words: t(`facilities.${id}.desc`) })),
  ];
}

export function HomePage({ locale }: { locale: Locale }) {
  const t = getT(locale);
  // One sentence per line; the splitter knows the Hindi full stop too.
  const [first, ...rest] = t("home.title").split(/(?<=[.।]) /);
  return (
    <>
      <section className="soft under-header relative overflow-hidden">
        <Pulse load className="absolute bottom-0 left-0 h-32 w-full lg:h-auto text-green/30 max-lg:hidden" />
        <div className="relative grid lg:min-h-[min(54rem,calc(100svh-7.75rem))] lg:grid-cols-[1.16fr_1fr]">
          <div className="edge relative z-10 flex flex-col justify-center pt-10 pb-12 lg:pt-4 lg:pr-0 lg:pb-40">
            <h1 className="words-in lg:text-[clamp(3.4rem,min(1rem+4.3vw,9.2vh),6rem)] lg:[:lang(hi)_&]:text-[clamp(2.9rem,1rem+3.1vw,4.6rem)] lg:[:lang(mr)_&]:text-[clamp(2.9rem,1rem+3.1vw,4.6rem)]">
              <span className="block"><Words text={first} /></span>
              <span className="block font-light text-green"><Words text={rest.join(" ")} from={first.split(" ").length} /></span>
            </h1>
            <p className="rise mt-7 max-w-lg text-xl leading-relaxed text-muted" style={order(6)}>{t("home.sub")}</p>
            <div className="rise mt-9 flex flex-wrap gap-3" style={order(8)}>
              <BookButton locale={locale} />
              <CallButton locale={locale} className="bg-white text-green hover:bg-mint" />
            </div>
          </div>
          <div className="rise relative h-[27rem] sm:h-[36rem] lg:h-auto" style={order(4)}>
            {/* The portrait moves only as a whole; the picture itself is never changed. */}
            <DoctorCutout locale={locale} priority className="sink absolute right-0 bottom-0 h-full w-auto lg:h-[min(97%,50rem)]" />
            <Link href={href(locale, "doctor")} className="group absolute bottom-5 left-[clamp(1.125rem,4vw,2.5rem)] flex items-center gap-5 rounded-full bg-white/95 py-2.5 pr-2.5 pl-7 max-[360px]:pr-6 max-[360px]:pl-6 shadow-[0_24px_50px_-24px_rgb(7_59_45/0.6)] transition-shadow duration-500 hover:shadow-[0_30px_60px_-20px_rgb(7_59_45/0.7)] lg:bottom-10 lg:left-0">
              <span>
                <span className="block text-lg leading-snug font-semibold text-deep">{t("doctor.name")}</span>
                <span className="block text-[0.9375rem] leading-snug text-muted">{t("doctor.degrees")}</span>
              </span>
              <span className="grid size-12 flex-none place-items-center rounded-full bg-green text-white max-[360px]:hidden transition-transform duration-500 ease-calm group-hover:translate-x-1"><ArrowRight size={20} aria-hidden /></span>
              <span className="sr-only">{t("ui.cta.profile")}</span>
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="help-title" className="relative z-20 pt-14 md:pt-20">
        <div className="wrap">
          <div className="grid items-end gap-7 lg:grid-cols-2 lg:gap-16">
            <h2 id="help-title" className="text-[clamp(1.8rem,1.3rem+1.6vw,2.75rem)]">{t("home.quickTitle")}</h2>
            <Finder items={finderItems(locale)} texts={{ label: t("home.find.label"), placeholder: t("home.find.placeholder"), button: t("home.find.button"), none: t("home.find.none") }} />
          </div>
          <ul className="mt-10 grid grid-cols-2 border-t border-line lg:mt-14 lg:grid-cols-4">
            <Task icon={<CalendarCheck size={30} strokeWidth={1.4} aria-hidden />} to={href(locale, "appointment")} label={t("ui.nav.appointment")} note={t("home.quick.book")} />
            <Task icon={<Phone size={30} strokeWidth={1.4} aria-hidden />} to={telHref} label={t("ui.cta.call")} note={site.phoneDisplay} />
            {showWhatsapp && <Task icon={<WhatsAppIcon size={30} />} to="whatsapp" label={t("ui.cta.whatsapp")} note={t("home.quick.whatsapp")} flag={<Pending locale={locale} fact="whatsapp" />} />}
            <Task icon={<MapPin size={30} strokeWidth={1.4} aria-hidden />} to={directionsHref} label={t("ui.cta.directions")} note={t("home.quick.directions")} />
          </ul>
        </div>
      </section>

      <section className="pt-[clamp(4rem,10vw,9.5rem)]">
        <div className="wrap">
          <p data-reveal="words" className="max-w-6xl text-[clamp(1.6rem,1.1rem+2.4vw,3.4rem)] leading-[1.22] font-light tracking-[-0.03em] text-pretty text-deep [:lang(hi)_&]:leading-[1.42] [:lang(hi)_&]:tracking-normal [:lang(mr)_&]:leading-[1.42] [:lang(mr)_&]:tracking-normal"><Words text={t("about.lead")} /></p>
          <div data-reveal="" className="mt-8"><MoreLink to={href(locale, "about")}>{t("ui.nav.about")}</MoreLink></div>
        </div>
      </section>

      <section className="pt-[clamp(4rem,10vw,9.5rem)]">
        <div className="wrap">
          <SectionHead title={t("home.servicesTitle")} sub={t("home.servicesSub")}>
            <MoreLink to={href(locale, "services")}>{t("ui.cta.allServices")}</MoreLink>
          </SectionHead>
        </div>
        {/* Phones and tablets: one row to swipe. */}
        <div role="region" tabIndex={0} aria-label={t("home.servicesTitle")} className="swipe snap-x snap-mandatory scroll-px-[clamp(1.125rem,4vw,2.5rem)] overflow-x-auto lg:hidden">
          <ul className="flex w-max gap-4 px-[clamp(1.125rem,4vw,2.5rem)]">
            {serviceIds.map((id) => (
              <li key={id} className="w-[78vw] max-w-sm snap-start">
                <div className="relative aspect-[4/5] overflow-hidden rounded-card bg-sky"><ServicePicture id={id} locale={locale} sizes="(min-width: 480px) 384px, 78vw" /></div>
                <h3 className="mt-5 text-2xl font-medium tracking-tight text-deep">{t(`services.${id}.name`)}{id === "heart" && <Pending locale={locale} fact="heartWording" />}</h3>
                <p className="mt-1.5 text-muted">{t(`services.${id}.desc`)}</p>
              </li>
            ))}
          </ul>
        </div>
        <ServiceStage steps={serviceIds.map((id) => ({
          id,
          picture: <ServicePicture id={id} locale={locale} sizes="(min-width: 1024px) 55vw, 1px" />,
          text: (
            <div className="border-l-2 border-line pl-10 transition-colors duration-700 group-data-active:border-gold">
              <h3 className="text-[clamp(2rem,1rem+2vw,3.25rem)] leading-[1.12] font-medium tracking-[-0.035em] text-muted transition-colors duration-700 group-data-active:text-deep [:lang(hi)_&]:leading-[1.35] [:lang(hi)_&]:tracking-normal [:lang(mr)_&]:leading-[1.35] [:lang(mr)_&]:tracking-normal">
                {t(`services.${id}.name`)}{id === "heart" && <Pending locale={locale} fact="heartWording" />}
              </h3>
              <p className="mt-4 max-w-md text-xl text-muted">{t(`services.${id}.desc`)}</p>
            </div>
          ),
        }))} />
      </section>

      <section className="relative overflow-hidden bg-deep text-white max-lg:mt-20">
        <Pulse className="absolute inset-x-0 top-10 h-32 w-full lg:h-auto text-gold/35 lg:top-6" />
        {/* No portrait here: the top of the page already shows it. */}
        <div className="wrap relative pt-40 pb-20 lg:pt-64 lg:pb-40">
          <figure>
            <blockquote data-reveal="words" className="text-[clamp(3rem,1rem+8.4vw,9rem)] leading-[0.98] font-medium tracking-[-0.05em] text-balance [:lang(hi)_&]:leading-[1.3] [:lang(hi)_&]:tracking-normal [:lang(mr)_&]:leading-[1.3] [:lang(mr)_&]:tracking-normal"><Words text={`“${t("doctor.motto")}”`} /></blockquote>
            <figcaption data-reveal="" className="mt-6 text-lg text-gold-light">{t("doctor.mottoLabel")}</figcaption>
          </figure>
          <div className="mt-14 grid gap-12 lg:mt-32 lg:grid-cols-[1fr_1.25fr] lg:gap-24">
            <div data-reveal="" className="lg:sticky lg:top-32 lg:self-start">
              <p className="text-lg text-white/75">{t("home.doctorTitle")}</p>
              <h2 className="mt-2 text-white">{t("doctor.name")}</h2>
              <p className="mt-4 text-lg text-white/90">{t("doctor.role")}</p>
              <dl className="mt-8 space-y-4">
                {[[t("profile.qualificationsTitle"), t("doctor.degrees")], [t("doctor.regLabel"), site.registration]].map(([name, value], index) => (
                  <div key={name}>
                    <dt className="text-[0.9375rem] text-white/75">{name}</dt>
                    <dd className="text-lg font-semibold">{value}{index === 1 && <Pending locale={locale} fact="registration" />}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-10 flex flex-wrap gap-3">
                <BookButton locale={locale} className="bg-white text-green hover:bg-mint" />
                <Link href={href(locale, "doctor")} className="btn btn-light">{t("ui.cta.profile")}</Link>
              </div>
            </div>
            <div className="space-y-7 text-lg leading-relaxed text-white/85 lg:text-xl lg:leading-relaxed">
              {getList(locale, "doctor.words").map((paragraph, index) => <p key={paragraph} data-reveal="" className={index ? undefined : "text-2xl leading-snug text-white lg:text-3xl lg:leading-snug"}>{paragraph}</p>)}
            </div>
          </div>
        </div>
      </section>

      <section className="section bg-mist">
        <OtherDoctorCards locale={locale} />
      </section>

      <section className="section">
        <div className="wrap">
          <SectionHead title={t("home.treatmentsTitle")} sub={t("home.treatmentsSub")}>
            <MoreLink to={href(locale, "treatments")}>{t("ui.cta.allTreatments")}</MoreLink>
          </SectionHead>
          <ul className="border-t border-line">
            {/* Phones show four; "See all treatments" above leads to the rest. */}
            {ongoingIds.map((id, index) => (
              <li key={id} data-reveal="" className={`border-b border-line ${index > 3 ? "max-sm:hidden" : ""}`}>
                <Link href={href(locale, "treatments", treatmentAnchors[id])} className="fill group grid min-h-20 grid-cols-[1fr_auto] items-center gap-x-8 py-5 sm:hover:px-6 lg:grid-cols-[1fr_1fr_auto] lg:py-7">
                  <span className="text-[clamp(1.5rem,1.2rem+1.3vw,2.5rem)] leading-tight font-medium tracking-[-0.03em] text-deep [:lang(hi)_&]:leading-normal [:lang(hi)_&]:tracking-normal [:lang(mr)_&]:leading-normal [:lang(mr)_&]:tracking-normal">{t(`treatments.${id}.name`)}</span>
                  <span className="text-muted max-lg:hidden">{t(`treatments.${id}.desc`)}</span>
                  <ArrowUpRight size={30} strokeWidth={1.4} className="text-green transition-transform duration-500 ease-calm group-hover:rotate-45" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
          <div data-reveal="" className="mt-14 grid gap-8 rounded-card bg-alert-soft p-6 md:p-10 lg:mt-20 lg:grid-cols-[1fr_1.4fr] lg:gap-16 lg:p-14">
            <div>
              <h3 className="flex items-start gap-3 text-3xl leading-tight font-medium tracking-tight text-alert"><TriangleAlert size={32} strokeWidth={1.6} className="mt-0.5 flex-none" aria-hidden />{t("treatmentsPage.urgentTitle")}</h3>
              <p className="mt-4 text-lg">{t("treatmentsPage.urgentSub")}</p>
            </div>
            <ul className="self-center">
              {urgentIds.map((id) => {
                const Glyph = treatmentIcons[id];
                return (
                  <li key={id} className="border-b border-alert/20 last:border-0">
                    <Link href={href(locale, "treatments", treatmentAnchors[id])} className="group flex min-h-16 items-center gap-5 text-xl font-semibold hover:text-alert">
                      <Glyph size={27} strokeWidth={1.6} className="flex-none text-alert" aria-hidden /><span className="flex-1">{t(`treatments.${id}.name`)}</span><ArrowRight size={21} className="transition-transform duration-500 ease-calm group-hover:translate-x-1.5" aria-hidden />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      <section className="section bg-mist">
        <div className="wrap">
          <SectionHead title={t("home.facilitiesTitle")} sub={t("home.facilitiesSub")} />
          <FacilityTiles locale={locale} ids={facilityIds} short />
          <p className="mt-8 sm:hidden"><MoreLink to={href(locale, "services")}>{t("ui.cta.allServices")}</MoreLink></p>
        </div>
      </section>

      <section>
        <div className="relative flex flex-col overflow-hidden bg-mist lg:min-h-[min(54rem,100svh)] lg:justify-center">
          <div className="grow relative aspect-[4/3] overflow-hidden sm:aspect-[2/1] lg:absolute lg:inset-0 lg:aspect-auto">
            <Image src="/images/family.jpg" alt={t("home.familyAlt")} fill sizes="100vw" className="drift object-cover object-[78%_40%]" />
          </div>
          <div className="wrap relative py-12">
            <div className="lg:max-w-[36rem]">
              <h2 data-reveal="words"><Words text={t("home.whyTitle")} /></h2>
              <p data-reveal="" className="mt-6 text-xl text-muted lg:text-ink">{t("home.whySub")}</p>
            </div>
          </div>
        </div>
        <ul className="wrap grid gap-x-8 gap-y-9 pt-16 sm:grid-cols-2 lg:grid-cols-5 lg:pt-24">
          {whyIds.map((id, index) => {
            const Glyph = whyIcons[id];
            return (
              <li key={id} data-reveal="" style={order(index)} className="flex gap-5 sm:block">
                <Glyph size={36} strokeWidth={1.2} className="flex-none text-green" aria-hidden />
                <div>
                  <h3 className="text-xl text-deep sm:mt-5">{t(`why.${id}.name`)}</h3>
                  <p className="mt-1.5 text-muted">{t(`why.${id}.desc`)}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="section">
        <div className="wrap grid gap-12 lg:grid-cols-[1fr_1.5fr] lg:gap-24">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <h2 data-reveal="words"><Words text={t("home.faqTitle")} /></h2>
            <p data-reveal="" className="mt-5 text-lg text-muted">{t("home.faqSub")}</p>
            <a href={telHref} className="btn btn-line mt-7"><Phone size={19} aria-hidden /> {site.phoneDisplay}</a>
          </div>
          <div className="border-t border-line">
            {getList<{ q: string; a: string }>(locale, "home.faq").map((item, index) => (
              <details key={item.q} open={index === 0} data-reveal="" className="group border-b border-line">
                <summary className="flex min-h-20 list-none items-center justify-between gap-6 py-6 text-xl font-medium tracking-tight text-deep transition-colors hover:text-green md:text-2xl [&::-webkit-details-marker]:hidden">
                  {item.q}<Plus size={28} strokeWidth={1.4} className="flex-none text-green transition-transform duration-500 ease-calm group-open:rotate-45" aria-hidden />
                </summary>
                <p className="max-w-2xl pb-8 text-lg text-muted">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <ContactBand locale={locale} />
    </>
  );
}

/** A photograph, or for admission the room types the hospital confirmed: a stock room would look like the hospital's own. */
function ServicePicture({ id, locale, sizes }: { id: ServiceId; locale: Locale; sizes: string }) {
  const t = getT(locale);
  const photo = servicePhotos[id];
  if (photo) return <Image src={photo.src} alt={t(photo.alt)} fill sizes={sizes} className={`object-cover ${photo.position ?? ""}`} />;
  return (
    <ul className="soft flex h-full flex-col justify-center gap-10 px-8 lg:px-20">
      {(["special", "sharing"] as const).map((room) => {
        const Glyph = facilityIcons[room];
        return (
          <li key={room} className="flex items-center gap-6 text-2xl font-medium tracking-tight text-deep lg:text-4xl">
            <Glyph strokeWidth={1.1} className="size-14 flex-none text-green lg:size-20" aria-hidden /> {t(`facilities.${room}.name`)}
          </li>
        );
      })}
    </ul>
  );
}

function Task({ icon, to, label, note, flag }: { icon: ReactNode; to: string; label: string; note: string; flag?: ReactNode }) {
  const className = "fill group flex h-full flex-col gap-6 px-1 py-7 lg:px-6 lg:py-9";
  const content = (
    <>
      <span className="flex items-start justify-between text-green">{icon}<ArrowUpRight size={22} strokeWidth={1.6} className="transition-transform duration-500 ease-calm group-hover:rotate-45" aria-hidden /></span>
      <span>
        <span className="block text-lg leading-snug font-semibold text-deep md:text-xl">{label}{flag}</span>
        <span className="mt-1 block text-[0.9375rem] leading-snug text-muted">{note}</span>
      </span>
    </>
  );
  const item = "border-line not-last:border-r max-lg:border-b max-lg:even:border-r-0 max-lg:odd:pr-4 max-lg:even:pl-4 lg:border-b";
  if (to === "whatsapp") return <li className={item}><WhatsAppLink className={className}>{content}</WhatsAppLink></li>;
  if (to.startsWith("/")) return <li className={item}><Link href={to} className={className}>{content}</Link></li>;
  const external = to.startsWith("https:") ? { target: "_blank", rel: "noopener noreferrer" } : {};
  return <li className={item}><a href={to} {...external} className={className}>{content}</a></li>;
}
