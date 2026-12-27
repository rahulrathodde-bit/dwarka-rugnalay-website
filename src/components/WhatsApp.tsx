"use client";

import { ArrowUpRight, Check, Phone, X } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { site, telHref, whatsappHref } from "@/lib/site";
import { WhatsAppIcon } from "./Icons";

const openEvent = "whatsapp:open";

/** Asks which number to message. Without JavaScript, or in a new tab, it opens the reception number. */
export function WhatsAppLink({ className, label, children }: { className: string; label?: string; children: ReactNode }) {
  return (
    <a
      href={whatsappHref(site.whatsapp[0].number)} target="_blank" rel="noopener noreferrer" className={className}
      aria-label={label} title={label} aria-haspopup="dialog"
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        dispatchEvent(new Event(openEvent));
      }}
    >
      {children}
    </a>
  );
}

/** The two WhatsApp numbers. Mounted once, in the Shell. */
export function WhatsAppChooser() {
  const { t } = useTranslation();
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();

  useEffect(() => {
    const show = () => { if (!dialog.current?.open) dialog.current?.showModal(); };
    addEventListener(openEvent, show);
    return () => removeEventListener(openEvent, show);
  }, []);

  return (
    <dialog
      ref={dialog} aria-labelledby="whatsapp-title"
      onPointerDown={(event) => { if (event.target === event.currentTarget) close(); }}
      className="quick m-auto w-[min(26rem,calc(100vw-1.25rem))] max-w-none rounded-[1.75rem] bg-white p-0 text-ink"
    >
      <div className="p-6">
        <div className="flex items-start justify-between gap-4">
          <h2 id="whatsapp-title" className="text-2xl">{t("ui.whatsapp.title")}</h2>
          <button type="button" onClick={close} aria-label={t("ui.whatsapp.close")} className="-mt-1.5 -mr-1.5 grid size-11 flex-none place-items-center rounded-full bg-mist text-deep hover:bg-mint"><X size={21} aria-hidden /></button>
        </div>
        <p className="mt-1 text-muted">{t("ui.whatsapp.sub")}</p>
        <ul className="mt-5 grid gap-3">
          {site.whatsapp.map(({ number, display }, index) => (
            <li key={number}>
              <NumberLink href={whatsappHref(number)} label={t(index ? "ui.whatsapp.other" : "ui.whatsapp.reception")} display={display} onClick={close} />
            </li>
          ))}
        </ul>
      </div>
    </dialog>
  );
}

function NumberLink({ href, label, display, done = false, onClick }: { href: string; label: string; display: string; done?: boolean; onClick: () => void }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" onClick={onClick} className="group flex items-center gap-4 rounded-card bg-mint p-4 text-deep transition-colors hover:bg-[#d3eadd]">
      <span className="grid size-12 flex-none place-items-center rounded-2xl bg-white text-green"><WhatsAppIcon size={25} /></span>
      <span className="grow">
        <span className="block text-[0.9375rem] leading-snug">{label}</span>
        <span className="block text-xl font-semibold whitespace-nowrap lining-nums">{display}</span>
      </span>
      {done ? <Check size={24} className="flex-none text-green" aria-hidden /> : <ArrowUpRight size={22} className="flex-none text-green" aria-hidden />}
    </a>
  );
}

/**
 * Shown after a form has opened WhatsApp. The site cannot see whether the patient pressed send, so it
 * says what is left to do and never that the request arrived.
 */
export function SendOnWhatsApp({ text, firstOpened, note, onEdit, children }: { text: string; firstOpened: boolean; note?: string; onEdit: () => void; children?: ReactNode }) {
  const { t } = useTranslation();
  const [opened, setOpened] = useState<number[]>(firstOpened ? [0] : []);
  return (
    <>
      <span className="grid size-14 place-items-center rounded-full bg-green text-white"><WhatsAppIcon size={29} /></span>
      <h2 className="mt-4 text-2xl text-deep">{t("form.whatsapp.title")}</h2>
      <p className="mt-2 text-lg leading-snug">{t("form.whatsapp.body")}</p>
      <ol className="mt-5 grid gap-3">
        {site.whatsapp.map(({ number, display }, index) => {
          const done = opened.includes(index);
          return (
            <li key={number}>
              <NumberLink
                href={whatsappHref(number, text)} display={display} done={done}
                label={t(done ? "form.whatsapp.openAgain" : index ? "form.whatsapp.sendSecond" : "form.whatsapp.sendFirst")}
                onClick={() => setOpened((before) => [...before, index])}
              />
            </li>
          );
        })}
      </ol>
      {note && <p className="mt-4 text-muted">{note}</p>}
      <div className="mt-5 flex flex-wrap gap-3">
        {children}
        <a href={telHref} className="btn btn-line"><Phone size={19} aria-hidden /> {t("ui.cta.call")}</a>
        <button type="button" onClick={onEdit} className="btn px-3 text-green hover:bg-mint">{t("form.whatsapp.edit")}</button>
      </div>
    </>
  );
}
