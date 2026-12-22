"use client";

import { useLocale } from "@/i18n/LocaleProvider";

/** The way out for a shopper who found nothing: one card, one button. */
export default function NotFoundBand({
  contactUrl,
  phone,
}: {
  contactUrl: string;
  /** null until the owner enters one; the button then carries its label alone. */
  phone: string | null;
}) {
  const { t } = useLocale();
  // The copy and the icon both name WhatsApp. They may only do that when the
  // link actually goes there — with no number set, contactLink falls back to
  // the store section, and this was promising a channel behind a WhatsApp
  // logo that led to an anchor on this same page.
  const isWhatsApp = contactUrl.includes("wa.me");

  return (
    <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-gold-500 p-6 sm:p-8">
      <div>
        <h2 className="font-heading text-xl font-extrabold uppercase leading-tight tracking-tight text-navy-950 sm:text-2xl">
          {t("notfound.title")}
        </h2>
        <p className="mt-2 max-w-md text-navy-900/85">{t(isWhatsApp ? "notfound.subtitle" : "notfound.subtitleNoWa")}</p>
      </div>
      <a
        href={contactUrl}
        {...(contactUrl.startsWith("/") ? {} : { target: "_blank", rel: "noreferrer" })}
        className="inline-flex min-h-tap-primary items-center justify-center gap-2 rounded-xl bg-navy-900 px-6 font-display text-sm font-bold uppercase tracking-wide text-white hover:bg-navy-800"
      >
        {isWhatsApp && (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 2C6.48 2 2 6.48 2 12c0 1.85.5 3.58 1.38 5.07L2 22l5.06-1.33A9.94 9.94 0 0 0 12 22c5.52 0 10-4.48 10-10S17.52 2 12 2zm0 18c-1.65 0-3.19-.47-4.5-1.28l-.32-.19-3.01.79.8-2.93-.21-.31A7.94 7.94 0 0 1 4 12c0-4.41 3.59-8 8-8s8 3.59 8 8-3.59 8-8 8z" />
          </svg>
        )}
        <span dir={isWhatsApp && phone ? "ltr" : undefined}>{(isWhatsApp && phone) || t("families.describeNoWa")}</span>
      </a>
    </div>
  );
}
