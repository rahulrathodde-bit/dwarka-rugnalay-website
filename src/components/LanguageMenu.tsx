"use client";

import { Check, ChevronDown, Languages } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { href, localeNames, locales, pageFromPath, type Locale } from "@/lib/routes";

/** Switches language and stays on the same page. Every option is a normal link. */
export function LanguageMenu({ locale, up = false }: { locale: Locale; up?: boolean }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const id = useId();
  const page = pageFromPath(usePathname()) ?? "home";

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <div ref={root} className="relative" onBlur={(event) => { if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}>
      <button
        ref={button} type="button" aria-expanded={open} aria-controls={id}
        aria-label={`${t("ui.chooseLanguage")}: ${localeNames[locale]}`} onClick={() => setOpen(!open)}
        className="flex min-h-11 items-center gap-1.5 rounded-full border border-line bg-white px-3.5 font-semibold max-[360px]:gap-1 max-[360px]:px-2.5 text-deep hover:border-green"
      >
        <Languages size={18} className="text-green max-sm:hidden xl:max-2xl:hidden" aria-hidden />
        <span>{localeNames[locale]}</span>
        <ChevronDown size={17} className={`transition-transform ${open ? "rotate-180" : ""}`} aria-hidden />
      </button>
      <ul id={id} hidden={!open} className={`absolute z-50 w-44 rounded-2xl border border-line bg-white p-1.5 shadow-[0_18px_40px_-14px_rgb(0_69_47/0.35)] ${up ? "bottom-full left-0 mb-2" : "right-0 mt-2"}`}>
        {locales.map((option) => (
          <li key={option}>
            <Link
              href={href(option, page)} hrefLang={option} lang={option} scroll={false}
              aria-current={option === locale ? "true" : undefined} onClick={() => setOpen(false)}
              className={`flex min-h-11 items-center justify-between rounded-xl px-3.5 text-ink hover:bg-mint ${option === locale ? "font-semibold text-green" : ""}`}
            >
              {localeNames[option]} {option === locale && <Check size={18} aria-hidden />}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
