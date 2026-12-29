import { ArrowDown, GraduationCap, HeartPulse, MapPin, Phone, Stethoscope } from "lucide-react";
import { treatmentIcons } from "@/components/Icons";
import { CtaBand, DoctorWords, EmailLine, OtherPhone, OtherDoctor } from "@/components/sections";
import { BookButton, Breadcrumb, DoctorCutout, order, Pending, Pulse, TileIcon, Words } from "@/components/ui";
import { getList, getT } from "@/lib/i18n";
import type { Locale } from "@/lib/routes";
import { otherDoctors, site, telHref } from "@/lib/site";

export function DoctorPage({ locale }: { locale: Locale }) {
  const t = getT(locale);
  const background = getList(locale, "profile.background");
  const expertise = getList(locale, "profile.expertise");
  const qualifications = getList<{ name: string; desc: string }>(locale, "profile.qualifications");
  return (
    <>
      <section className="soft under-header relative overflow-hidden">
        <Pulse load className="absolute bottom-0 left-0 h-32 w-full lg:h-auto text-green/30 max-lg:hidden" />
        <div className="relative grid lg:min-h-[min(50rem,calc(100svh-7.75rem))] lg:grid-cols-[1.12fr_1fr]">
          <div className="flex flex-col edge justify-center pt-10 pb-12 lg:pt-4 lg:pb-40">
            <Breadcrumb locale={locale} page="doctor" />
            <h1 className="words-in"><Words text={t("profile.title")} /></h1>
            <p className="rise mt-7 text-xl font-semibold text-green" style={order(4)}>{t("doctor.role")}</p>
            <p className="rise mt-1 text-xl text-muted" style={order(5)}>{t("doctor.degrees")}</p>
            <div className="rise mt-9 flex flex-wrap gap-3" style={order(6)}>
              <BookButton locale={locale} />
              <a href={telHref} className="btn bg-white text-green hover:bg-mint"><Phone size={19} aria-hidden /> {t("ui.cta.call")}</a>
            </div>
          </div>
          <div className="rise relative h-[27rem] sm:h-[36rem] lg:h-auto" style={order(2)}>
            <DoctorCutout locale={locale} priority className="sink absolute right-0 bottom-0 h-full w-auto lg:h-[min(97%,47rem)]" />
          </div>
        </div>
      </section>

      <nav aria-label={t("ui.nav.doctor")} className="border-b border-line">
        <ul className="wrap flex flex-col py-3 sm:flex-row sm:flex-wrap sm:gap-x-10">
          {otherDoctors.map(({ id, anchor }) => (
            <li key={id}>
              <a href={`#${anchor}`} className="flex min-h-12 items-center gap-2 text-lg font-semibold text-green underline-offset-4 hover:underline">{t(`${id}.name`)} <ArrowDown size={18} aria-hidden /></a>
            </li>
          ))}
        </ul>
      </nav>

      <section className="section">
        <div className="wrap grid gap-12 lg:grid-cols-[1.6fr_1fr] lg:gap-20">
          <div className="space-y-20 lg:space-y-28">
            <div>
              <h2 data-reveal="words"><Words text={t("profile.introTitle")} /></h2>
              <p className="mt-4 text-lg">{t("about.founderLead")}</p>
              <div className="mt-4 text-lg"><DoctorWords locale={locale} /></div>
              <p className="mt-6 text-lg text-muted">{t("about.founderBody")}</p>
            </div>
            <div>
              <h2 data-reveal="words"><Words text={t("profile.backgroundTitle")} /></h2>
              <ul className="mt-8 divide-y divide-line border-y border-line text-xl">
                {background.map((item) => (
                  <li key={item} data-reveal="" className="py-6">{item}</li>
                ))}
              </ul>
            </div>
            <div>
              <h2 data-reveal="words"><Words text={t("profile.expertiseTitle")} /></h2>
              <ul className="mt-5 grid gap-4 sm:grid-cols-2">
                {expertise.map((item, index) => (
                  <li key={item} className="flex items-center gap-4 rounded-card bg-mist p-5 text-lg font-semibold">
                    <TileIcon tone="white" icon={[Stethoscope, HeartPulse, treatmentIcons.kidney, treatmentIcons.liver][index]} />
                    <span>{item}{index === 1 && <Pending locale={locale} fact="heartWording" />}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-muted">{t("profile.expertiseBody")}</p>
            </div>
          </div>

          <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-card bg-mint p-7">
              <h2 className="text-2xl">{t("profile.qualificationsTitle")}</h2>
              <ul className="mt-5 space-y-5">
                {qualifications.map((item) => (
                  <li key={item.name} className="flex gap-4">
                    <GraduationCap size={26} strokeWidth={1.6} className="mt-0.5 flex-none text-green" aria-hidden />
                    <span><span className="block font-semibold">{item.name}</span><span className="text-muted">{item.desc}</span></span>
                  </li>
                ))}
              </ul>
              <p className="mt-6 border-t border-green/20 pt-5">
                <span className="text-muted">{t("doctor.regLabel")}</span><br />
                <span className="font-semibold">{site.registration}</span><Pending locale={locale} fact="registration" />
              </p>
            </div>
            <div className="rounded-card bg-mist p-7">
              <h2 className="text-2xl">{t("footer.contact")}</h2>
              <p className="mt-4 text-muted">{t("hospital.phoneLabel")}</p>
              <a href={telHref} className="flex min-h-11 items-center gap-3 text-xl font-semibold text-green underline-offset-4 hover:underline"><Phone size={21} aria-hidden /> {site.phoneDisplay}</a>
              <OtherPhone locale={locale} />
              <EmailLine locale={locale} />
              <p className="mt-2 flex gap-3"><MapPin size={21} className="mt-1 flex-none text-green" aria-hidden /> {t("hospital.name")}, {t("hospital.address")}</p>
            </div>
          </aside>
        </div>
      </section>

      {otherDoctors.map((doctor, index) => (
        <section key={doctor.id} id={doctor.anchor} className={`section scroll-mt-16 ${index % 2 ? "" : "bg-mist"}`}>
          <div className="wrap"><OtherDoctor locale={locale} doctor={doctor} /></div>
        </section>
      ))}

      <CtaBand locale={locale} title={t("profile.consultTitle")} body={t("profile.consultBody")} />
    </>
  );
}
