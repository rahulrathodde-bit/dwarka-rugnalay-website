import { CalendarCheck, Phone } from "lucide-react";
import { getT } from "@/lib/i18n";
import type { Locale } from "@/lib/routes";
import { showWhatsapp, telHref } from "@/lib/site";
import { WhatsAppIcon } from "./Icons";
import { QuickAppointmentLink } from "./QuickAppointment";
import { WhatsAppLink } from "./WhatsApp";

/** Phones and tablets: a fixed bar at the thumb. Desktop: two buttons at the edge, narrow enough to stay in the page margin and never cover text. */
export function QuickContact({ locale }: { locale: Locale }) {
  const t = getT(locale);
  const item = "flex min-h-15 flex-1 flex-col items-center justify-center gap-0.5 px-1 text-[0.9375rem] leading-tight font-semibold";
  return (
    <nav aria-label={t("ui.quickNav")}>
      <div className="fixed inset-x-0 bottom-0 z-30 flex border-t border-line bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
        <a href={telHref} className={`${item} text-green`}><Phone size={21} aria-hidden /> {t("ui.cta.callShort")}</a>
        {showWhatsapp && (
          <WhatsAppLink className={`${item} border-l border-line text-green`}><WhatsAppIcon size={22} /> {t("ui.cta.whatsapp")}</WhatsAppLink>
        )}
        <QuickAppointmentLink locale={locale} className={`${item} bg-green text-white`}><CalendarCheck size={21} aria-hidden /> {t("ui.cta.bookShort")}</QuickAppointmentLink>
      </div>
      <div className="fixed right-0 bottom-6 z-30 hidden flex-col overflow-hidden rounded-l-2xl bg-white shadow-[0_16px_40px_-16px_rgb(4_55_42/0.45)] lg:flex">
        {showWhatsapp && (
          <WhatsAppLink label={t("ui.cta.whatsapp")} className="grid h-12 w-[38px] place-items-center border-b border-line text-green hover:bg-mint focus-visible:-outline-offset-4"><WhatsAppIcon size={23} /></WhatsAppLink>
        )}
        <a href={telHref} aria-label={t("ui.cta.call")} title={t("ui.cta.call")} className="grid h-12 w-[38px] place-items-center text-green hover:bg-mint focus-visible:-outline-offset-4"><Phone size={21} aria-hidden /></a>
      </div>
    </nav>
  );
}
