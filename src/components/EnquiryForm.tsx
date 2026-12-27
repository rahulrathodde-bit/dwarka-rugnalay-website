"use client";

import { CircleCheck, LoaderCircle, Phone, Send } from "lucide-react";
import { useTranslation } from "react-i18next";
import { genders, times } from "@/lib/forms";
import { localeNames, locales, type Locale } from "@/lib/routes";
import { formsUseServer, showWhatsapp, site, telHref } from "@/lib/site";
import { ErrorText, Field, Honeypot, Options } from "./form/Field";
import { useEnquiry } from "./form/useEnquiry";
import { WhatsAppIcon } from "./Icons";
import { SendOnWhatsApp, WhatsAppLink } from "./WhatsApp";

/** The full appointment form and the contact form. */
export function EnquiryForm({ kind, locale }: { kind: "appointment" | "contact"; locale: Locale }) {
  const { t } = useTranslation();
  const { errors, sending, result, draft, panel, reset, formProps } = useEnquiry(kind, locale);
  const field = (name: string) => ({ form: kind, name, error: errors[name], value: draft[name] });

  const contactOptions = (
    <div className="mt-5 flex flex-wrap gap-3">
      <a href={telHref} className="btn btn-green"><Phone size={19} aria-hidden /> {t("ui.cta.callShort")}: <span className="whitespace-nowrap">{site.phoneDisplay}</span></a>
      {showWhatsapp && <WhatsAppLink className="btn btn-line"><WhatsAppIcon /> {t("ui.cta.whatsapp")}</WhatsAppLink>}
    </div>
  );

  if (result?.status === "whatsapp")
    return (
      <div ref={panel} tabIndex={-1} role="status" className="rounded-card border border-line bg-white p-6 outline-none md:p-9">
        <SendOnWhatsApp text={result.text} firstOpened={result.opened} note={kind === "appointment" ? t("form.whatsapp.after") : undefined} onEdit={reset} />
      </div>
    );

  if (result?.status === "received")
    return (
      <div ref={panel} tabIndex={-1} role="status" className="rounded-card border border-line bg-mist p-7 outline-none md:p-10">
        <span className="grid size-14 place-items-center rounded-full bg-green text-white"><CircleCheck size={28} aria-hidden /></span>
        <h2 className="mt-5 text-3xl">{t("form.result.receivedTitle")}</h2>
        <p className="mt-3 text-lg">{t(kind === "appointment" ? "form.result.receivedBody" : "form.result.messageReceivedBody")}</p>
        <p className="mt-3 font-semibold">{t("form.result.reference", { reference: result.reference })}</p>
        {contactOptions}
        <button type="button" onClick={reset} className="link mt-4">{t("form.result.another")}</button>
      </div>
    );

  return (
    <form {...formProps} className="rounded-card border border-line bg-white p-6 shadow-[0_24px_60px_-40px_rgb(0_69_47/0.45)] md:p-9">
      <p className="mb-6 text-[0.9375rem] text-muted"><span aria-hidden className="text-alert">*</span> {t("form.required")}</p>
      {(result?.status === "failed" || result?.status === "limited") && (
        <div ref={panel} tabIndex={-1} role="alert" className="mb-7 rounded-2xl bg-alert-soft p-5 outline-none">
          <p className="font-semibold text-alert">{t("form.result.failedTitle")}</p>
          <p className="mt-1">{t(result.status === "limited" ? "form.result.limitedBody" : "form.result.failedBody")}</p>
          {contactOptions}
        </div>
      )}
      <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
        <Field {...field("name")} label={t(kind === "appointment" ? "form.name" : "form.contactName")} className={kind === "appointment" ? "sm:col-span-2" : ""}>
          {(props) => <input {...props} type="text" autoComplete="name" maxLength={80} />}
        </Field>
        <Field {...field("mobile")} label={t("form.mobile")} hint={t("form.mobileHint")}>
          {(props) => <input {...props} type="tel" inputMode="tel" autoComplete="tel" maxLength={18} />}
        </Field>
        {kind === "appointment" ? (
          <>
            <Field {...field("age")} label={t("form.age")}>{(props) => <input {...props} type="text" inputMode="numeric" maxLength={3} />}</Field>
            <Field {...field("gender")} label={t("form.gender")}>
              {(props) => <select {...props}><Options values={genders} label={(value) => t(`form.genderOptions.${value}`)} empty={t("form.select")} /></select>}
            </Field>
            <Field {...field("language")} value={draft.language ?? locale} label={t("form.language")}>
              {(props) => <select {...props}><Options values={locales} label={(value) => localeNames[value as Locale]} empty={t("form.select")} /></select>}
            </Field>
            <Field {...field("date")} label={t("form.date")}>{(props) => <input {...props} type="date" />}</Field>
            <Field {...field("time")} label={t("form.time")} hint={t("form.timeHint")}>
              {(props) => <select {...props}><Options values={times} label={(value) => t(`form.timeOptions.${value}`)} empty={t("form.select")} /></select>}
            </Field>
            <Field {...field("reason")} label={t("form.reason")} hint={t("form.reasonHint")} className="sm:col-span-2">
              {(props) => <textarea {...props} rows={3} maxLength={500} />}
            </Field>
          </>
        ) : (
          <Field {...field("message")} label={t("form.message")} className="sm:col-span-2">
            {(props) => <textarea {...props} rows={5} maxLength={500} />}
          </Field>
        )}
        <Honeypot />
      </div>

      <div className="mt-6">
        <label className="flex cursor-pointer items-start gap-3">
          <input type="checkbox" name="consent" required defaultChecked={draft.consent === "on"} aria-invalid={Boolean(errors.consent)} aria-describedby={errors.consent ? `${kind}-consent-error` : undefined} className="mt-1 size-6 flex-none accent-green" />
          <span>{t("form.consent")}</span>
        </label>
        {errors.consent && <ErrorText id={`${kind}-consent-error`}>{t("form.errors.consentRequired")}</ErrorText>}
        <details className="mt-2">
          <summary className="inline-block py-2 font-semibold text-green underline decoration-gold decoration-2 underline-offset-4">{t("form.privacyTitle")}</summary>
          <p className="text-muted">{t("form.privacy")}</p>
        </details>
      </div>

      <p role="status" className="mt-3 font-semibold text-alert empty:hidden">{Object.keys(errors).length ? t("form.summary") : ""}</p>
      {!formsUseServer && <p className="mt-4 text-muted">{t("form.whatsapp.note")}</p>}
      <div className="mt-5 flex flex-wrap gap-3">
        <button type="submit" aria-disabled={sending} className="btn btn-green grow aria-disabled:opacity-70 sm:grow-0">
          {sending ? <LoaderCircle size={20} className="animate-spin" aria-hidden /> : formsUseServer ? <Send size={19} aria-hidden /> : <WhatsAppIcon />}
          {sending ? t("form.sending") : t(!formsUseServer ? "form.whatsapp.submit" : kind === "appointment" ? "form.submitAppointment" : "form.submitContact")}
        </button>
        <a href={telHref} className="btn btn-line grow sm:grow-0"><Phone size={19} aria-hidden /> {t("ui.cta.call")}</a>
      </div>
    </form>
  );
}
