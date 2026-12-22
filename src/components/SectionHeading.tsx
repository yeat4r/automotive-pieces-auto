"use client";

import { useLocale } from "@/i18n/LocaleProvider";
import type { DictKey } from "@/i18n/dictionaries";

/** The title of a section, the same everywhere: one size, one distance to what follows. */
export default function SectionHeading({ k, sub }: { k: DictKey; /** A line under it, only when it says something the title does not. */ sub?: React.ReactNode }) {
  const { t } = useLocale();
  return (
    <div className="mb-5 sm:mb-6">
      <h2 className="font-heading text-xl font-extrabold uppercase leading-tight tracking-tight text-navy-950 sm:text-3xl">{t(k)}</h2>
      {sub && <p className="mt-1.5 text-sm text-gray-600 sm:text-base">{sub}</p>}
    </div>
  );
}
