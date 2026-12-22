"use client";

import { useRouter } from "next/navigation";
import { useLocale } from "@/i18n/LocaleProvider";
import { filterHref, toggleBrand, type CatalogFilters } from "@/lib/catalog-filters";
import type { CategoryFacets } from "@/lib/data/catalog";

type BrandFacet = { name: string; slug: string; count: number };

/**
 * The bar above the grid: how many parts are on screen, which filters are
 * narrowing the list (each removable on its own), the sort order, and grid or
 * list.
 *
 * Every link and the sort select carry the *whole* filter state through.
 * Changing "Prix croissant" to "Pertinence" used to drop whichever single
 * brand was selected, because it only ever knew about one; a price band or an
 * "en stock" tick would have gone the same way.
 */
export default function CatalogControls({
  basePath,
  brands,
  filters,
  facets,
  count,
  view,
  onView,
  filterButton,
}: {
  basePath: string;
  brands: BrandFacet[];
  filters: CatalogFilters;
  facets: CategoryFacets;
  /** What is on screen right now, after the vehicle filter too. */
  count: number;
  view: "grid" | "list";
  onView: (v: "grid" | "list") => void;
  /** Opens the filters where there is no sidebar for them (FilterSheet). */
  filterButton?: React.ReactNode;
}) {
  const { t } = useLocale();
  const router = useRouter();

  const chips: { key: string; label: string; href: string }[] = [
    ...filters.brands.map((slug) => ({
      key: `brand-${slug}`,
      // A brand can drop out of the facet list (out of stock, unset) while it
      // is still in the URL from an earlier visit; fall back to the slug
      // rather than rendering an empty chip.
      label: brands.find((b) => b.slug === slug)?.name ?? slug,
      href: filterHref(basePath, { ...filters, brands: toggleBrand(filters.brands, slug) }),
    })),
    ...(filters.min !== undefined || filters.max !== undefined
      ? [
          {
            key: "price",
            label: `${filters.min ?? facets.priceMin} – ${filters.max ?? facets.priceMax} DT`,
            href: filterHref(basePath, { ...filters, min: undefined, max: undefined }),
          },
        ]
      : []),
    ...(filters.stock
      ? [{ key: "stock", label: t("cat.inStockOnly"), href: filterHref(basePath, { ...filters, stock: undefined }) }]
      : []),
  ];

  const toggle = (active: boolean) =>
    `inline-flex items-center justify-center w-10 min-h-tap-compact transition-colors ${
      active ? "bg-gold-500 text-navy-950" : "bg-white text-gray-500 hover:text-navy-900"
    }`;

  return (
    // On a phone the three controls are one row — filter, sort, layout — and
    // the count comes after it. They were four rows, and the first part of
    // the aisle started below the fold.
    <div className="mb-4 flex flex-col-reverse gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <p className="text-sm text-gray-600">
          <strong className="font-semibold text-navy-950">{count}</strong> {t(count > 1 ? "cat.references" : "cat.reference")}
        </p>
        {chips.map((c) => (
          <a
            key={c.key}
            href={c.href}
            className="inline-flex items-center gap-1.5 text-xs px-2.5 min-h-tap-compact rounded-full bg-navy-900 text-white font-semibold"
          >
            {c.label} <span aria-hidden="true">✕</span>
          </a>
        ))}
      </div>

      <div className="flex min-w-0 items-center gap-2 sm:ms-auto">
        {filterButton}
        {/* One control, labelled inline the way the mock reads: "Trier par :
            Pertinence". The label is part of the tap target. */}
        <label className="flex min-h-tap min-w-0 flex-1 items-center gap-1.5 rounded-lg border border-navy-900/15 bg-white pe-1.5 ps-3 text-sm text-gray-700 sm:flex-none">
          <span className="whitespace-nowrap text-gray-500 max-sm:sr-only">{t("cat.sortBy")} :</span>
          <select
            value={filters.sort ?? ""}
            onChange={(e) => router.push(filterHref(basePath, { ...filters, sort: e.target.value || undefined }))}
            className="min-h-tap-compact w-full min-w-0 bg-transparent pe-1 font-semibold text-navy-950 outline-none"
          >
            <option value="">{t("cat.relevance")}</option>
            <option value="price-asc">{t("cat.priceAsc")}</option>
            <option value="price-desc">{t("cat.priceDesc")}</option>
          </select>
        </label>

        {/* Grid or list, on every screen including a phone.
            The toggle used to be hidden below sm, on the grounds that a list
            of tall cards is longer than the grid it replaces. That was true of
            the list as it was then. It is a compact row now — picture on the
            left, everything else beside it, the way the Tunisian shops that
            sell the most parts lay theirs out — and it is the layout that has
            room for the reference and a line of description. Two honest
            options, and the shopper picks; the grid is still the default. */}
        <div className="flex shrink-0 overflow-hidden rounded-lg border border-navy-900/15" role="group" aria-label="Affichage">
          <button type="button" aria-pressed={view === "grid"} aria-label={t("cat.gridView")} onClick={() => onView("grid")} className={toggle(view === "grid")}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" />
              <rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" />
            </svg>
          </button>
          <button type="button" aria-pressed={view === "list"} aria-label={t("cat.listView")} onClick={() => onView("list")} className={`${toggle(view === "list")} border-s border-navy-900/15`}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M8 6h13M8 12h13M8 18h13" /><circle cx="4" cy="6" r="1" /><circle cx="4" cy="12" r="1" /><circle cx="4" cy="18" r="1" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
