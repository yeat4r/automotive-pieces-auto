import { getPartsBrands } from "@/lib/data/catalog";
import BrandGrid from "./BrandGrid";
import SectionHeading from "./SectionHeading";

/**
 * The equipment makers the shop carries, as a board.
 *
 * This was an auto-scrolling marquee of brand names on navy. Three things
 * were wrong with it. The tiles were `<div>`s, so the one question a shopper
 * has here — "do you carry Bosch?" followed by "show me" — had no answer: it
 * was a decorative strip. The names were set in type on a dark band, where a
 * maker's mark is the recognisable thing and every one of those marks is
 * drawn for white. And it moved on its own, so reading it meant waiting for
 * the name you wanted to come back round.
 *
 * It is a still grid now, on white, every tile a link into the catalogue
 * filtered to that maker. The logo the shop has uploaded in
 * /admin/catalogue/marques, the name set in type where there is none — never a
 * drawn stand-in, which would be an invented maker's mark.
 *
 * The tiles and the phone's "see all" control live in BrandGrid, which is a
 * client component because that button holds state; the query stays here on
 * the server.
 */
export default async function BrandBoard() {
  const brands = await getPartsBrands();
  if (brands.length === 0) return null;

  return (
    <section id="marques" className="mx-auto w-full min-w-0 shell-w px-4 py-7 sm:py-10">
      <SectionHeading k="home.brands" />

      {/* Only the fields a tile draws. The Brand row also carries the admin's
          own bookkeeping, and this is a client component's props —
          everything passed here is serialised into the page. */}
        <BrandGrid
          brands={brands.map((b) => ({
            id: b.id,
            name: b.name,
            slug: b.slug,
            logoUrl: b.logoUrl,
            count: b._count.products,
          }))}
        />
    </section>
  );
}
