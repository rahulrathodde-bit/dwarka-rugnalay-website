import { MapPin, Phone } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { getT } from "@/lib/i18n";
import { href, pageKeys, type Locale } from "@/lib/routes";
import { site, telHref } from "@/lib/site";
import { EmailLine, OtherPhone } from "./sections";
import { LanguageMenu } from "./LanguageMenu";

export function Footer({ locale }: { locale: Locale }) {
  const t = getT(locale);
  return (
    <footer className="overflow-hidden bg-deep text-white max-lg:pb-20">
      <div className="wrap grid gap-10 pt-20 pb-16 md:grid-cols-[1.3fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-4">
            <span className="rounded-full bg-white p-1"><Image src="/images/logo.png" alt="" width={76} height={76} /></span>
            <span className="text-3xl font-medium tracking-tight">{t("hospital.name")}</span>
          </div>
          <p className="mt-5 max-w-sm text-white/85">{t("footer.about")}</p>
          <div className="mt-6"><p className="mb-2 text-white/70">{t("ui.language")}</p><LanguageMenu locale={locale} up /></div>
        </div>
        <div>
          <h2 className="text-base font-normal tracking-normal text-white/70">{t("footer.pages")}</h2>
          <ul className="mt-3">
            {pageKeys.map((key) => (
              <li key={key}><Link href={href(locale, key)} className="inline-flex min-h-10 items-center underline-offset-4 hover:underline">{t(`ui.nav.${key}`)}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-base font-normal tracking-normal text-white/70">{t("footer.contact")}</h2>
          <p className="mt-3 text-[0.9375rem] text-white/70">{t("hospital.phoneLabel")}</p>
          <a href={telHref} className="flex min-h-11 items-center gap-3 text-xl font-semibold underline-offset-4 hover:underline"><Phone size={20} className="text-white/70" aria-hidden /> {site.phoneDisplay}</a>
          <OtherPhone locale={locale} className="text-[0.9375rem]" />
          <EmailLine locale={locale} className="text-[0.9375rem]" />
          <p className="mt-2 flex gap-3"><MapPin size={20} className="mt-1 flex-none text-white/70" aria-hidden /> {t("hospital.address")}</p>
        </div>
      </div>
      <div className="wrap pb-8 text-[0.9375rem] text-white/85"><div className="flex flex-col gap-2 border-t border-white/20 pt-6 lg:pr-20">
        <p>{t("footer.disclaimer")} {t("footer.photos")}</p>
        <p>{t("footer.rights", { year: new Date().getFullYear() })}</p>
      </div></div>
    </footer>
  );
}
