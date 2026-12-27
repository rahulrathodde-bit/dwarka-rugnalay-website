"use client";

import { CircleAlert } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

export type ControlProps = {
  id: string; name: string; required: boolean; defaultValue: string; className: string;
  "aria-invalid": boolean; "aria-describedby"?: string;
};

type Props = {
  form: string;
  name: string;
  label: string;
  /** Translation key under "form.errors". */
  error?: string;
  hint?: string;
  value?: string;
  required?: boolean;
  /** Adds "(optional)" to the label. */
  optional?: boolean;
  className?: string;
  children: (props: ControlProps) => ReactNode;
};

/** Label, control, error and hint, connected for screen readers. */
export function Field({ form, name, label, error, hint, value = "", required = true, optional = false, className, children }: Props) {
  const { t } = useTranslation();
  const id = `${form}-${name}`;
  const described = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block font-semibold">
        {label} {required && <span aria-hidden className="text-alert">*</span>}{optional && <span className="font-normal text-muted">({t("quick.optional")})</span>}
      </label>
      {children({ id, name, required, "aria-invalid": Boolean(error), "aria-describedby": described, defaultValue: value, className: "field" })}
      {error && <ErrorText id={`${id}-error`}>{t(`form.errors.${error}`)}</ErrorText>}
      {hint && <p id={`${id}-hint`} className="mt-1.5 text-[0.9375rem] leading-snug text-muted">{hint}</p>}
    </div>
  );
}

export function ErrorText({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} className="mt-1.5 flex items-start gap-1.5 text-[0.9375rem] leading-snug font-medium text-alert">
      <CircleAlert size={17} className="mt-0.5 flex-none" aria-hidden />{children}
    </p>
  );
}

export function Options({ values, label, empty }: { values: readonly string[]; label: (value: string) => string; empty: string }) {
  return (
    <>
      <option value="">{empty}</option>
      {values.map((value) => <option key={value} value={value}>{label(value)}</option>)}
    </>
  );
}

/** People never see this field. Simple bots fill it in, and the API then refuses the request. */
export function Honeypot() {
  return (
    <div className="hidden" aria-hidden>
      <label>Website <input type="text" name="website" tabIndex={-1} autoComplete="off" /></label>
    </div>
  );
}
