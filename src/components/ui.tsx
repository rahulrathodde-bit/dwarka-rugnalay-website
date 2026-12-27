import { ArrowRight, CalendarCheck, Clock3, MapPin, Phone } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Fragment, type CSSProperties, type ReactNode } from "react";
import { getT } from "@/lib/i18n";
import { href, type Locale, type PageKey } from "@/lib/routes";
import { confirmed, directionsHref, isLive, site, telHref, type Fact } from "@/lib/site";
import type { Icon } from "./Icons";

/** Marks a fact the hospital still has to confirm. Shown only while the site is under review. */
export function Pending({ locale, fact }: { locale: Locale; fact?: Fact }) {
  if (isLive || (fact && confirmed[fact])) return null;
  return (
    <span className="ml-1.5 inline-flex translate-y-[-1px] items-center gap-1 rounded-full border border-gold-dark/50 bg-gold-light px-2 py-0.5 align-middle font-sans text-[0.8125rem] leading-snug font-semibold tracking-normal whitespace-nowrap text-ink">
      <Clock3 size={13} aria-hidden /> {getT(locale)("ui.review.chip")}
    </span>
  );
}

export function BookButton({ locale, className = "btn-green" }: { locale: Locale; className?: string }) {
  return (
    <Link href={href(locale, "appointment")} className={`btn ${className}`}>
      <CalendarCheck size={20} aria-hidden /> {getT(locale)("ui.cta.book")}
    </Link>
  );
}

export function CallButton({ locale, className = "btn-line" }: { locale: Locale; className?: string }) {
  return (
    <a href={telHref} className={`btn ${className}`}>
      <Phone size={19} aria-hidden /> {getT(locale)("ui.cta.call")}
    </a>
  );
}

export function DirectionsButton({ locale, className = "btn-line" }: { locale: Locale; className?: string }) {
  return (
    <a href={directionsHref} target="_blank" rel="noopener noreferrer" className={`btn ${className}`}>
      <MapPin size={19} aria-hidden /> {getT(locale)("ui.cta.directions")}
    </a>
  );
}

export function MoreLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link href={to} className="link">
      {children} <ArrowRight size={18} aria-hidden />
    </Link>
  );
}

/** A text split into words, so that a heading can come in word by word. */
export function Words({ text, from = 0 }: { text: string; from?: number }) {
  return text.split(" ").map((word, index) => (
    <Fragment key={index}><span className="word"><span style={order(index + from)}>{word}</span></span>{" "}</Fragment>
  ));
}

/** Position in a staggered entrance. */
export const order = (index: number) => ({ "--i": index }) as CSSProperties;

/** A decorative heartbeat line that draws itself. `load` starts it with the page, otherwise on scroll. */
export function Pulse({ className = "", load = false }: { className?: string; load?: boolean }) {
  return (
    <svg viewBox="200 0 1000 120" preserveAspectRatio="xMinYMid slice" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden
      data-reveal={load ? undefined : "line"} className={`pulse ${load ? "pulse-in" : ""} ${className}`}>
      <path pathLength={1} d="M0 70H250c14 0 16-14 28-14s14 14 28 14h22l10 12 18-72 20 98 12-38h26c18 0 20-22 36-22s18 22 36 22H760c14 0 16-14 28-14s14 14 28 14h22l10 12 18-72 20 98 12-38h26c18 0 20-22 36-22s18 22 36 22H1200" />
    </svg>
  );
}

export function SectionHead({ title, sub, children }: { title: string; sub?: string; children?: ReactNode }) {
  return (
    <div className="mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-4 md:mb-20">
      <div className="max-w-3xl">
        <h2 data-reveal="words"><Words text={title} /></h2>
        {sub && <p data-reveal="" className="mt-5 max-w-xl text-lg text-muted md:text-xl">{sub}</p>}
      </div>
      {children && <div data-reveal="">{children}</div>}
    </div>
  );
}

/** Icon in a soft square, for cards. */
export function TileIcon({ icon: Glyph, tone = "mint" }: { icon: Icon; tone?: "mint" | "white" | "alert" }) {
  const tones = { mint: "bg-mint text-green", white: "bg-white text-green", alert: "bg-white text-alert" };
  return <span className={`grid size-14 flex-none place-items-center rounded-2xl ${tones[tone]}`}><Glyph size={27} strokeWidth={1.6} aria-hidden /></span>;
}

/** Opening of an inner page, with an optional photograph that runs to the right edge of the screen. */
export function PageHero({ locale, page, title, sub, image }: { locale: Locale; page: PageKey; title: string; sub?: string; image?: { src: string; alt: string; position?: string } }) {
  return (
    <section className="soft under-header overflow-hidden">
      <div className={`grid ${image ? "lg:min-h-[min(40rem,calc(100svh-7.75rem))] lg:grid-cols-[1.1fr_1fr]" : ""}`}>
        <div className={`edge flex flex-col justify-center py-14 md:py-20 ${image ? "lg:pr-14" : "lg:pt-24 lg:pb-28"}`}>
          <Breadcrumb locale={locale} page={page} />
          <h1 className="words-in max-w-4xl"><Words text={title} /></h1>
          {sub && <p className="rise mt-7 max-w-xl text-xl text-muted" style={order(5)}>{sub}</p>}
        </div>
        {image && (
          <div className="rise relative h-72 overflow-hidden sm:h-96 lg:h-full lg:rounded-tl-[4rem]" style={order(2)}>
            <Image src={image.src} alt={image.alt} fill loading="eager" fetchPriority="high" sizes="(min-width: 1024px) 50vw, 100vw" className={`drift object-cover ${image.position ?? ""}`} />
          </div>
        )}
      </div>
    </section>
  );
}

export function Breadcrumb({ locale, page }: { locale: Locale; page: PageKey }) {
  const t = getT(locale);
  return (
    <nav aria-label="Breadcrumb" className="mb-5 text-[0.9375rem] text-muted">
      <Link href={href(locale, "home")} className="inline-block py-1 underline-offset-4 hover:underline">{t("ui.nav.home")}</Link>
      <span aria-hidden className="mx-2.5 text-ink/30">/</span>
      <span aria-current="page" className="text-deep">{t(`ui.nav.${page}`)}</span>
    </nav>
  );
}

/** The portrait without its background. Place it at the bottom right of its parent:
    the sleeve ends at the right edge of the picture. */
export function DoctorCutout({ locale, priority = false, className = "" }: { locale: Locale; priority?: boolean; className?: string }) {
  return (
    <Image src="/images/dr-chavhan-cutout.webp" alt={getT(locale)("home.portraitAlt")} width={1181} height={1331} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"}
      sizes="(min-width: 1024px) 620px, 100vw" className={`max-w-none ${className}`} />
  );
}

export function MapPanel({ locale }: { locale: Locale }) {
  const t = getT(locale);
  if (site.mapEmbedUrl)
    return (
      <iframe src={site.mapEmbedUrl} title={t("contactPage.mapTitle")} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-full min-h-80 w-full rounded-card border-0" />
    );
  return (
    <div className="relative grid h-full min-h-80 place-items-center overflow-hidden rounded-card bg-white p-8 text-center">
      <div className="relative max-w-sm">
        <MapPin size={40} strokeWidth={1.4} className="mx-auto mb-4 text-green" aria-hidden />
        <p className="text-xl font-semibold text-deep">{t("hospital.name")}</p>
        <p className="mt-1 text-lg">{t("hospital.address")}</p>
        <DirectionsButton locale={locale} className="btn-green mt-5" />
      </div>
    </div>
  );
}
