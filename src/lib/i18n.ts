import i18next, { type i18n, type TOptions } from "i18next";
import en from "@/locales/en.json";
import hi from "@/locales/hi.json";
import mr from "@/locales/mr.json";
import type { Locale } from "./routes";

type Dictionary = typeof en;
const dictionaries: Record<Locale, Dictionary> = { en, hi, mr };
const instances = new Map<Locale, i18n>();

function instance(locale: Locale) {
  let i18n = instances.get(locale);
  if (!i18n) {
    i18n = i18next.createInstance();
    void i18n.init({
      lng: locale,
      fallbackLng: "en",
      resources: Object.fromEntries(
        Object.entries(dictionaries).map(([key, value]) => [key, { translation: value }]),
      ),
      interpolation: { escapeValue: false }, // React escapes output
      initAsync: false,
    });
    instances.set(locale, i18n);
  }
  return i18n;
}

export type T = (key: string, options?: TOptions) => string;

/** Translator for server components. */
export const getT = (locale: Locale): T => {
  const { t } = instance(locale);
  return (key, options) => String(t(key, options ?? {}));
};

/** Reads a list (or list of objects) from the translation files. */
export const getList = <Item = string>(locale: Locale, key: string) =>
  instance(locale).t(key, { returnObjects: true }) as unknown as Item[];

/** The part of the dictionary that interactive (client) components need. */
export const clientResources = (locale: Locale) => {
  const { ui, form, quick, services } = dictionaries[locale];
  return { ui, form, quick, services };
};
export type ClientResources = ReturnType<typeof clientResources>;
