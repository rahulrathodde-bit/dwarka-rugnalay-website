"use client";

import { CalendarCheck, CircleCheck, LoaderCircle, Phone, TriangleAlert, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { times } from "@/lib/forms";
import { href, localeNames, locales, pageFromPath, type Locale, type PageKey } from "@/lib/routes";
import { bookableServiceIds, formsUseServer, site, telHref } from "@/lib/site";
import { Field, Honeypot, Options } from "./form/Field";
import { useEnquiry } from "./form/useEnquiry";
import { WhatsAppIcon } from "./Icons";
import { SendOnWhatsApp } from "./WhatsApp";

const openDelay = 1_500;
const openEvent = "quick-appointment:open";
const closedKey = "quick-appointment-closed";

/** Once closed, the popup stays closed until the browser tab is closed. */
let closedInMemory = false;
const wasClosed = () => {
  try {
    return closedInMemory || sessionStorage.getItem(closedKey) === "1";
  } catch {
    return closedInMemory; // storage is blocked in some private windows
  }
};
const rememberClosed = () => {
  closedInMemory = true;
  try {
    sessionStorage.setItem(closedKey, "1");
  } catch {}
};
/** Set while the visitor changes the language inside the popup, so that it comes straight back. */
let reopen = false;

/** Opens the popup. Without JavaScript, or in a new tab, it is a link to the appointment page. */
export function QuickAppointmentLink({ locale, className, onOpen, children }: { locale: Locale; className: string; onOpen?: () => void; children: ReactNode }) {
  return (
    <Link
      href={href(locale, "appointment")} className={className} aria-haspopup="dialog"
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        onOpen?.();
        dispatchEvent(new Event(openEvent));
      }}
    >
      {children}
    </Link>
  );
}

export function QuickAppointment({ locale }: { locale: Locale }) {
  const { t } = useTranslation();
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  // The form is mounted while the popup is open, so each opening starts clean but keeps the draft.
  const [open, setOpen] = useState(false);
  const page: PageKey = pageFromPath(usePathname()) ?? "home";

  useEffect(() => {
    const show = () => setOpen(true);
    addEventListener(openEvent, show);
    return () => removeEventListener(openEvent, show);
  }, []);

  useEffect(() => {
    if (!reopen && (page !== "home" || wasClosed())) return;
    const timer = setTimeout(() => {
      reopen = false;
      setOpen(true);
    }, reopen ? 0 : openDelay);
    return () => clearTimeout(timer);
  }, [page]);

  useEffect(() => {
    if (!open || dialog.current?.open) return;
    dialog.current?.showModal();
    // Focus the heading, not the first field: that would push up the keyboard on a phone.
    title.current?.focus({ preventScroll: true });
  }, [open]);

  function closed() {
    if (!reopen) rememberClosed();
    setOpen(false);
  }
  const close = () => dialog.current?.close();

  return (
    <dialog
      ref={dialog} aria-labelledby="quick-title" onClose={closed}
      onPointerDown={(event) => { if (event.target === event.currentTarget) close(); }}
      className="quick m-auto max-h-[94dvh] w-[min(35rem,calc(100vw-1.25rem))] max-w-none overflow-hidden rounded-[1.75rem] bg-white p-0 text-ink"
    >
      {open && (
        <div className="flex max-h-[94dvh] flex-col">
          <p className="flex flex-wrap items-center justify-center gap-x-1.5 bg-blue px-4 py-1.5 text-center text-[0.9375rem] leading-snug text-white">
            <TriangleAlert size={16} className="flex-none max-sm:hidden" aria-hidden />
            {t("quick.emergency")} <a href={telHref} className="py-0.5 font-semibold whitespace-nowrap underline underline-offset-3">{site.phoneDisplay}</a>
          </p>
          <div className="overflow-y-auto overscroll-contain px-5 pt-3 sm:px-8 sm:pt-4">
            <div className="flex items-center justify-between gap-3">
              <Image src="/images/logo.png" alt={t("ui.logoAlt")} width={56} height={56} className="size-13 max-[360px]:size-11 sm:size-14" />
              <ul className="ml-auto flex items-center text-[0.9375rem]" aria-label={t("ui.chooseLanguage")}>
                {locales.map((option) => (
                  <li key={option}>
                    <Link
                      href={href(option, page)} hrefLang={option} lang={option} scroll={false} aria-current={option === locale ? "true" : undefined}
                      onClick={() => { reopen = option !== locale; }}
                      className="grid min-h-11 place-items-center px-2 text-blue max-[360px]:px-1.5 underline-offset-4 hover:underline aria-[current=true]:font-semibold aria-[current=true]:text-ink"
                    >
                      {localeNames[option]}
                    </Link>
                  </li>
                ))}
              </ul>
              <button type="button" onClick={close} aria-label={t("quick.close")} className="grid size-11 flex-none place-items-center rounded-full bg-mint text-deep hover:bg-green hover:text-white">
                <X size={22} aria-hidden />
              </button>
            </div>
            <h2 id="quick-title" ref={title} tabIndex={-1} className="mt-2 text-[1.55rem] outline-none sm:text-[2rem]">{t("quick.title")}</h2>
            <p className="mt-1.5 leading-snug text-muted">{t("quick.sub")}</p>
            <QuickForm locale={locale} onClose={close} />
          </div>
        </div>
      )}
    </dialog>
  );
}

function QuickForm({ locale, onClose }: { locale: Locale; onClose: () => void }) {
  const { t } = useTranslation();
  const { errors, sending, result, draft, panel, reset, formProps } = useEnquiry("quick", locale);
  const field = (name: string) => ({ form: "quick", name, error: errors[name], value: draft[name] });

  const done = <button type="button" onClick={onClose} className="btn btn-green">{t("quick.done")}</button>;

  if (result?.status === "whatsapp")
    return (
      <div ref={panel} tabIndex={-1} role="status" className="mt-5 border-t border-line pt-6 pb-7 outline-none">
        <SendOnWhatsApp text={result.text} firstOpened={result.opened} note={t("form.whatsapp.after")} onEdit={reset}>{done}</SendOnWhatsApp>
      </div>
    );

  if (result?.status === "received")
    return (
      <div ref={panel} tabIndex={-1} role="status" className="mt-5 border-t border-line pt-6 pb-7 outline-none">
        <span className="grid size-14 place-items-center rounded-full bg-green text-white"><CircleCheck size={30} aria-hidden /></span>
        <h3 className="mt-4 text-2xl text-deep">{t("quick.successTitle")}</h3>
        <p className="mt-2 text-lg">{t("quick.success")}</p>
        <p className="mt-3 font-semibold">{t("form.result.reference", { reference: result.reference })}</p>
        <p className="mt-1 text-muted">{t("quick.successNote")}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          {done}
          <a href={telHref} className="btn btn-line"><Phone size={19} aria-hidden /> {t("ui.cta.call")}</a>
        </div>
      </div>
    );

  return (
    <form {...formProps} className="mt-5">
      {(result?.status === "failed" || result?.status === "limited") && (
        <div ref={panel} tabIndex={-1} role="alert" className="mb-5 rounded-2xl bg-alert-soft p-4 outline-none">
          <p className="font-semibold text-alert">{t("form.result.failedTitle")}</p>
          <p>{t(result.status === "limited" ? "form.result.limitedBody" : "form.result.failedBody")}</p>
        </div>
      )}
      <input type="hidden" name="consent" value="on" />
      <Honeypot />
      <div className="grid gap-x-4 gap-y-3.5 sm:grid-cols-2">
        <Field {...field("name")} label={t("quick.name")}>
          {(props) => <input {...props} type="text" autoComplete="name" maxLength={80} placeholder={t("quick.namePlaceholder")} />}
        </Field>
        <Field {...field("mobile")} label={t("form.mobile")}>
          {(props) => <input {...props} type="tel" inputMode="tel" autoComplete="tel" maxLength={18} placeholder={t("quick.mobilePlaceholder")} />}
        </Field>
        <Field {...field("service")} label={t("quick.service")} required={false} className="sm:col-span-2">
          {(props) => <select {...props}><Options values={bookableServiceIds} label={(value) => t(`services.${value}.name`)} empty={t("quick.serviceAny")} /></select>}
        </Field>
        <div className="grid grid-cols-2 gap-x-3 sm:col-span-2 sm:gap-x-4">
          <Field {...field("date")} label={t("quick.date")} required={false}>{(props) => <input {...props} type="date" />}</Field>
          <Field {...field("time")} label={t("quick.time")} required={false}>
            {(props) => <select {...props}><Options values={times.filter((time) => time !== "any")} label={(value) => t(`form.timeOptions.${value}`)} empty={t("form.timeOptions.any")} /></select>}
          </Field>
        </div>
        <Field {...field("message")} label={t("quick.message")} required={false} optional className="sm:col-span-2">
          {(props) => <textarea {...props} rows={2} maxLength={500} placeholder={t("quick.messagePlaceholder")} />}
        </Field>
      </div>
      <p className="mt-4 text-[0.875rem] leading-snug text-muted">{!formsUseServer && `${t("form.whatsapp.note")} `}{t("quick.consent")}</p>
      {/* Stays in view while the fields scroll on a small screen. */}
      <div className="sticky bottom-0 -mx-5 mt-3 flex items-center gap-1 border-t border-line bg-white px-5 py-3 sm:-mx-8 sm:gap-3 sm:px-8 sm:py-4">
        <button type="submit" aria-disabled={sending} className="btn btn-green flex-1 px-4 whitespace-nowrap max-[400px]:px-2.5 max-[400px]:text-base max-[400px]:[&_svg]:hidden aria-disabled:opacity-70">
          {sending ? <LoaderCircle size={20} className="animate-spin" aria-hidden /> : formsUseServer ? <CalendarCheck size={20} className="max-sm:hidden" aria-hidden /> : <WhatsAppIcon />}
          {sending ? t("form.sending") : t("quick.submit")}
        </button>
        <button type="button" onClick={onClose} className="btn px-3 whitespace-nowrap text-green max-[400px]:px-2 max-[400px]:text-base hover:bg-mint sm:px-4">{t("quick.skip")}</button>
      </div>
    </form>
  );
}
