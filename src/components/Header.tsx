"use client";

import { CalendarCheck, MapPin, Menu, Phone, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useTranslation } from "react-i18next";
import { href, pageFromPath, type Locale, type PageKey } from "@/lib/routes";
import { site, telHref } from "@/lib/site";
import { LanguageMenu } from "./LanguageMenu";
import { QuickAppointmentLink } from "./QuickAppointment";

const links: PageKey[] = ["home", "about", "doctor", "services", "treatments", "contact"];

export function Header({ locale }: { locale: Locale }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const page = pageFromPath(usePathname());
  const header = useRef<HTMLElement>(null);

  // Clear over the first section, white after that. It steps aside while scrolling down and returns on the way up.
  useEffect(() => {
    let last = scrollY;
    const update = () => {
      const element = header.current;
      if (!element || Math.abs(scrollY - last) < 6 && scrollY > 6) return;
      element.toggleAttribute("data-scrolled", scrollY > 60);
      element.toggleAttribute("data-away", scrollY > last && scrollY > 700 && !element.contains(document.activeElement));
      last = scrollY;
    };
    update();
    addEventListener("scroll", update, { passive: true });
    return () => removeEventListener("scroll", update);
  }, []);

  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [open]);

  return (
    // On wide screens the top line scrolls away and only the menu stays.
    <header ref={header} data-open={open || undefined}
      className="sticky top-0 z-40 transition-[translate,background-color,box-shadow] duration-500 ease-calm data-away:not-data-open:-translate-y-full data-open:bg-white data-scrolled:bg-white data-scrolled:shadow-[0_1px_0_var(--color-line)] md:-top-10">
      <div className="hidden h-10 text-[0.9375rem] text-deep md:block">
        <div className="wrap flex h-10 items-center justify-between gap-6">
          <p className="flex items-center gap-2 text-muted"><MapPin size={16} aria-hidden /> {t("ui.place")}</p>
          <p className="flex items-center gap-6">
            <span className="hidden text-muted lg:inline">{t("ui.ambulance")}</span>
            <a href={telHref} className="flex min-h-10 items-center gap-2 font-semibold underline-offset-4 hover:underline"><Phone size={16} aria-hidden /> <span className="sr-only">{t("ui.cta.call")}:</span> {site.phoneDisplay}</a>
          </p>
        </div>
      </div>
      <div className="wrap flex h-18 items-center justify-between gap-3 max-[360px]:gap-1.5 md:h-21">
        <Link href={href(locale, "home")} onClick={() => setOpen(false)} className="flex min-w-0 items-center gap-2.5 max-[360px]:gap-1.5 md:gap-3">
          <Image src="/images/logo.png" alt={t("ui.logoAlt")} width={64} height={64} loading="eager" className="size-12 flex-none max-[360px]:size-10 md:size-15" />
          <span className="min-w-0">
            <span className="block text-lg leading-[1.15] max-[360px]:text-[0.9375rem] font-semibold tracking-tight text-deep sm:whitespace-nowrap md:text-[1.35rem]">{t("ui.brand")}</span>
            <span className="hidden truncate text-sm leading-snug text-muted sm:block md:hidden">{t("ui.place")}</span>
          </span>
        </Link>

        <nav aria-label={t("ui.mainNav")} className="hidden xl:block">
          <ul className="flex items-center">
            {links.map((key) => (
              <li key={key}>
                <Link href={href(locale, key)} aria-current={page === key ? "page" : undefined}
                  className="relative block px-2.5 py-2 text-base xl:max-[90rem]:px-2 font-medium whitespace-nowrap text-ink transition-colors after:absolute after:inset-x-2.5 xl:max-[90rem]:after:inset-x-2 after:bottom-1 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-gold after:transition-transform after:duration-500 after:ease-calm hover:text-green hover:after:scale-x-100 aria-[current=page]:text-green aria-[current=page]:after:scale-x-100">
                  {t(`ui.nav.${key}`)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex flex-none items-center gap-2 max-[360px]:gap-1">
          <LanguageMenu locale={locale} />
          <QuickAppointmentLink locale={locale} className="btn btn-green hidden min-h-11 px-5 py-1.5 whitespace-nowrap md:inline-flex">
            <CalendarCheck size={18} aria-hidden /> {t("quick.submit")}
          </QuickAppointmentLink>
          <button type="button" aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? t("ui.closeMenu") : t("ui.menu")} onClick={() => setOpen(!open)} className="grid size-11 place-items-center rounded-full bg-mint text-deep xl:hidden">
            {open ? <X size={22} aria-hidden /> : <Menu size={22} aria-hidden />}
          </button>
        </div>
      </div>

      <nav id="mobile-menu" hidden={!open} aria-label={t("ui.mainNav")} className="absolute inset-x-0 top-full max-h-[calc(100dvh-9rem)] overflow-y-auto border-b border-line bg-white shadow-[0_24px_30px_-20px_rgb(0_69_47/0.4)] xl:hidden">
        <ul className="wrap py-3">
          {links.map((key, index) => (
            <li key={key} className="rise border-b border-line last:border-0" style={{ "--i": index * 0.5 } as CSSProperties}>
              <Link href={href(locale, key)} onClick={() => setOpen(false)} aria-current={page === key ? "page" : undefined}
                className="flex min-h-16 items-center text-2xl tracking-tight aria-[current=page]:font-semibold aria-[current=page]:text-green">
                {t(`ui.nav.${key}`)}
              </Link>
            </li>
          ))}
          <li className="py-4">
            <QuickAppointmentLink locale={locale} onOpen={() => setOpen(false)} className="btn btn-green w-full">
              <CalendarCheck size={20} aria-hidden /> {t("quick.submit")}
            </QuickAppointmentLink>
          </li>
        </ul>
      </nav>
    </header>
  );
}
