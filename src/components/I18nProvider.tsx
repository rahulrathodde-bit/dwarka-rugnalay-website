"use client";

import { createInstance } from "i18next";
import { useState, type ReactNode } from "react";
import { I18nextProvider } from "react-i18next";
import type { ClientResources } from "@/lib/i18n";
import type { Locale } from "@/lib/routes";

/** Gives interactive components their texts, in the page's language only. */
export function I18nProvider({ locale, resources, children }: { locale: Locale; resources: ClientResources; children: ReactNode }) {
  const [i18n] = useState(() => {
    const instance = createInstance();
    void instance.init({
      lng: locale,
      resources: { [locale]: { translation: resources } },
      interpolation: { escapeValue: false },
      initAsync: false,
    });
    return instance;
  });
  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>;
}
