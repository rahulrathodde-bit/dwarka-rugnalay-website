"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { indiaDate, maxDaysAhead, validators, type Errors, type FormKind } from "@/lib/forms";
import type { Locale } from "@/lib/routes";
import { formsUseServer, site, whatsappHref } from "@/lib/site";
import { submitForm, type SubmitResult } from "@/lib/submit";
import { enquiryText } from "@/lib/whatsapp";

type Values = Record<string, string>;

/**
 * Typed values survive a language switch or closing the popup. They stay in this tab's memory
 * only and are gone after a reload, because they may describe someone's health.
 */
const drafts: Record<FormKind, Values> = { appointment: {}, quick: {}, contact: {} };

/** When each form was first shown. Reopening the popup with a kept draft does not restart it. */
const firstShown: Partial<Record<FormKind, number>> = {};

const read = (form: HTMLFormElement): Values =>
  Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, String(value)]));

const check = (kind: FormKind, values: Values): Errors => {
  const result = validators[kind](values);
  return result.ok ? {} : result.errors;
};

/** State shared by every form: validation, sending, result, focus. */
export function useEnquiry(kind: FormKind, locale: Locale) {
  const { t } = useTranslation();
  const [errors, setErrors] = useState<Errors>({});
  const [tried, setTried] = useState(false);
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<SubmitResult | null>(null);
  const [draft, setDraft] = useState(() => drafts[kind]);
  const form = useRef<HTMLFormElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  // Set in the browser, because a page built yesterday would carry yesterday's date.
  useEffect(() => {
    firstShown[kind] ??= Date.now();
    const date = form.current?.elements.namedItem("date");
    if (date instanceof HTMLInputElement) {
      date.min = indiaDate();
      date.max = indiaDate(maxDaysAhead);
    }
  }, [kind, result]);

  useEffect(() => {
    panel.current?.focus({ preventScroll: true });
    panel.current?.scrollIntoView({ block: "center" });
  }, [result]);

  function showErrors(next: Errors) {
    setErrors(next);
    const first = [...(form.current?.elements ?? [])].find((element) => (element as HTMLInputElement).name in next);
    (first as HTMLElement | undefined)?.focus();
  }

  async function submit(event: { preventDefault(): void }) {
    event.preventDefault();
    if (!form.current || sending) return;
    const values = read(form.current);
    setTried(true);
    const checked = validators[kind](values);
    if (!checked.ok) return showErrors(checked.errors);

    if (!formsUseServer) {
      const text = enquiryText(checked.data, locale, t);
      // At once, inside the click: browsers block a window that opens later.
      const tab = window.open(whatsappHref(site.whatsapp[0].number, text), "_blank");
      if (tab) tab.opener = null;
      return setResult({ status: "whatsapp", text, opened: Boolean(tab) });
    }

    setSending(true);
    const answer = await submitForm(kind, { language: locale, ...values, elapsed: Date.now() - (firstShown[kind] ?? 0) });
    setSending(false);
    if (answer.status === "invalid") return showErrors(answer.errors);
    if (answer.status === "received") drafts[kind] = {};
    setResult(answer);
  }

  function change() {
    if (!form.current) return;
    const values = read(form.current);
    drafts[kind] = values;
    if (tried) setErrors(check(kind, values));
  }

  function reset() {
    setDraft(drafts[kind]);
    setResult(null);
    setTried(false);
    setErrors({});
  }

  return { errors, sending, result, draft, panel, reset, formProps: { ref: form, noValidate: true, onSubmit: submit, onChange: change } };
}
