"use client";

import { ArrowRight, Search } from "lucide-react";
import Link from "next/link";
import { useId, useRef, useState } from "react";

/** `words` holds everything a visitor may type for this entry, such as symptoms. */
export type FinderItem = { label: string; group: string; href: string; words: string };
type Texts = { label: string; placeholder: string; button: string; none: string };

const fold = (text: string) => text.toLowerCase().normalize("NFC");

/** Finds a condition, service or facility by name or symptom. Nothing typed here leaves the browser. */
export function Finder({ items, texts }: { items: FinderItem[]; texts: Texts }) {
  const id = useId();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const list = useRef<HTMLUListElement>(null);
  const terms = fold(query).split(/\s+/).filter(Boolean);
  const matches = items.filter((item) => terms.every((term) => fold(item.label + " " + item.words).includes(term)));
  // Matches in the name come before matches in the description.
  const shown = [...matches].sort((a, b) => Number(fold(b.label).includes(fold(query))) - Number(fold(a.label).includes(fold(query)))).slice(0, 6);
  const visible = open && terms.length > 0;

  return (
    <form
      role="search" className="relative" onFocus={() => setOpen(true)}
      onSubmit={(event) => { event.preventDefault(); list.current?.querySelector("a")?.click(); }}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}
      onKeyDown={(event) => event.key === "Escape" && setOpen(false)}
    >
      <label htmlFor={id} className="sr-only">{texts.label}</label>
      <div className="flex items-center gap-2 rounded-full bg-white p-2 pl-5 shadow-[0_18px_40px_-22px_rgb(7_59_45/0.5)] focus-within:outline-3 focus-within:outline-green/35">
        <Search size={22} className="flex-none text-green" aria-hidden />
        <input
          id={id} type="text" value={query} autoComplete="off" enterKeyHint="search" placeholder={texts.placeholder} aria-controls={`${id}-results`}
          onChange={(event) => { setQuery(event.target.value); setOpen(true); }}
          className="min-h-11 w-full min-w-0 bg-transparent text-[1.0625rem] text-ink outline-none placeholder:text-muted"
        />
        <button type="submit" aria-label={texts.button} className="grid size-11 flex-none place-items-center rounded-full bg-green text-white hover:bg-deep">
          <ArrowRight size={21} aria-hidden />
        </button>
      </div>
      <div id={`${id}-results`} aria-live="polite">
        {visible && (
          <ul ref={list} className="absolute inset-x-0 top-full z-20 mt-2 rounded-3xl bg-white p-2 shadow-[0_28px_60px_-20px_rgb(7_59_45/0.5)]">
            {shown.map((item) => (
              <li key={item.group + item.label}>
                <Link href={item.href} onClick={() => setOpen(false)} className="flex min-h-12 items-center justify-between gap-4 rounded-2xl px-4 py-2 hover:bg-mint">
                  <span className="font-semibold text-deep">{item.label}</span>
                  <span className="text-right text-[0.9375rem] text-muted">{item.group}</span>
                </Link>
              </li>
            ))}
            {!shown.length && <li className="px-4 py-3 text-muted">{texts.none}</li>}
          </ul>
        )}
      </div>
    </form>
  );
}
