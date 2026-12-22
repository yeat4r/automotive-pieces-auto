"use client";

import { useLocale } from "@/i18n/LocaleProvider";
import { track } from "@/lib/track";
import { contactLink, contactLinkProps } from "@/lib/contact-link";

/**
 * "Vous ne savez pas quelle pièce chercher ?" — the last tile of the families
 * board, for the shopper none of the others is for.
 *
 * On a phone it takes the two places left at the end of the last row, where
 * there was a hole; on a wider screen it is a line under the board.
 */
export function FamiliesFooter({ whatsapp, fillsRow }: { whatsapp: string | null; /** Two of three places are free on the last row of a phone. */ fillsRow: boolean }) {
  const { t } = useLocale();
  // The copy names WhatsApp, so it may only be shown when there is a WhatsApp
  // number to send the shopper to; contactLink falls back to /contact.
  const href = contactLink({ whatsapp, email: null }, t("families.describe"));
  return (
    <div
      className={`flex flex-col items-start justify-between gap-3 rounded-xl bg-navy-50 p-4 sm:col-span-full sm:mt-2 sm:flex-row sm:items-center sm:px-6 ${
        fillsRow ? "col-span-2" : "col-span-full"
      }`}
    >
      <p className="text-sm leading-snug text-navy-900 sm:text-base">{t(whatsapp ? "families.noQuestion" : "families.noQuestionNoWa")}</p>
      <a
        href={href}
        {...contactLinkProps(href)}
        onClick={() => track("whatsapp_clicked", { source: "families_footer" })}
        className="inline-flex min-h-tap shrink-0 items-center rounded-xl bg-navy-900 px-5 font-display text-sm font-bold uppercase tracking-wide text-white hover:bg-navy-800"
      >
        {t(whatsapp ? "families.describe" : "families.describeNoWa")}
      </a>
    </div>
  );
}
