import { CtaBand, DoctorWords, FacilityTiles } from "@/components/sections";
import { BookButton, DoctorCutout, MoreLink, PageHero, Pending, SectionHead, Words, order } from "@/components/ui";
import { getList, getT } from "@/lib/i18n";
import { href, type Locale } from "@/lib/routes";
import { facilityIds, telHref } from "@/lib/site";

type Item = { name: string; desc: string };

export function AboutPage({ locale }: { locale: Locale }) {
  const t = getT(locale);
  const expertise = getList(locale, "profile.expertise");
  return (
    <>
      <PageHero locale={locale} page="about" title={t("about.title")} image={{ src: "/images/consultation.jpg", alt: t("about.imageAlt"), position: "object-[30%_50%]" }} />

      <section className="section">
        <div className="wrap grid gap-x-16 gap-y-6 lg:grid-cols-[1.4fr_1fr]">
          <p data-reveal="words" className="text-[clamp(1.6rem,1.1rem+2vw,2.9rem)] leading-[1.26] font-light tracking-[-0.03em] text-deep [:lang(hi)_&]:leading-[1.45] [:lang(hi)_&]:tracking-normal [:lang(mr)_&]:leading-[1.45] [:lang(mr)_&]:tracking-normal"><Words text={t("about.lead")} /></p>
          <p data-reveal="" className="text-lg text-muted lg:pt-2">{t("about.body")}</p>
        </div>
      </section>

      <section className="bg-mist">
        <div>
          <div className="wrap grid gap-8 py-16 md:grid-cols-[2fr_3fr] md:grid-rows-[auto_1fr] md:gap-x-10 lg:grid-cols-[5fr_7fr] lg:gap-x-24 lg:py-36">
            {/* Centred on the face, with both shoulders cut evenly by the frame. */}
            <div data-reveal="" className="soft relative aspect-[4/5] w-full overflow-hidden rounded-card">
              <DoctorCutout locale={locale} className="absolute bottom-0 left-1/2 h-auto w-[108%] -translate-x-[52.8%]" />
            </div>
            <div className="md:row-span-2">
              <p className="text-lg text-muted">{t("home.doctorTitle")}</p>
              <h2 data-reveal="words" className="mt-2"><Words text={t("doctor.name")} /></h2>
              <p className="mt-2 text-lg font-semibold text-green">{t("doctor.role")}</p>
              <p className="mt-1 text-lg">{t("doctor.degrees")}</p>
              <div className="mt-8 border-t border-line pt-8"><DoctorWords locale={locale} /></div>
              <div className="mt-8 flex flex-wrap gap-3">
                <BookButton locale={locale} />
                <a href={telHref} className="btn bg-white text-green hover:bg-mint">{t("ui.cta.contact")}</a>
              </div>
              <div className="mt-3"><MoreLink to={href(locale, "doctor")}>{t("ui.cta.profile")}</MoreLink></div>
            </div>
            <div>
              <h3>{t("profile.expertiseTitle")}</h3>
              <ul className="mt-3 border-t border-line">
                {expertise.map((item, index) => (
                  <li key={item} className="border-b border-line py-3">{item}{index === 1 && <Pending locale={locale} fact="heartWording" />}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <SectionHead title={t("about.approachTitle")} sub={t("about.approachSub")} />
          <ol className="grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {getList<Item>(locale, "about.approach").map((step, index) => (
              <li key={step.name} data-reveal="" style={order(index)} className="relative border-t-2 border-green pt-7">
                <h3 className="text-3xl leading-tight font-medium tracking-tight text-deep">{step.name}</h3>
                <p className="mt-2 text-muted">{step.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section bg-mist">
        <div className="wrap">
          <SectionHead title={t("about.facilitiesTitle")} sub={t("home.facilitiesSub")}>
            <MoreLink to={href(locale, "services")}>{t("ui.cta.allServices")}</MoreLink>
          </SectionHead>
          <FacilityTiles locale={locale} ids={facilityIds} />
        </div>
      </section>

      <section className="section">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
          <div>
            <h2 data-reveal="words"><Words text={t("about.careTitle")} /></h2>
            <p data-reveal="" className="mt-6 text-lg text-muted">{t("about.careBody")}</p>
          </div>
          <dl className="divide-y divide-line border-y border-line">
            {getList<Item>(locale, "about.care").map((item) => (
              <div key={item.name} data-reveal="" className="grid gap-1 py-8 sm:grid-cols-[12rem_1fr] sm:gap-6">
                <dt className="text-2xl font-medium tracking-tight text-deep">{item.name}</dt>
                <dd className="text-muted">{item.desc}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <CtaBand locale={locale} title={t("profile.consultTitle")} body={t("profile.consultBody")} />
    </>
  );
}
