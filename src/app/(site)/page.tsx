import Hero from "@/components/Hero";
import PartFinder from "@/components/PartFinder";
import BrandBoard from "@/components/BrandBoard";
import CategoryGrid from "@/components/CategoryGrid";
import ProductGrid from "@/components/ProductGrid";
import WhyUs from "@/components/WhyUs";
import AppPromo from "@/components/AppPromo";
import NotFoundBand from "@/components/NotFoundBand";
import B2BBand from "@/components/B2BBand";
import SectionHeading from "@/components/SectionHeading";
import { getTopSellers, getActivePromotions, getTopSubcategories } from "@/lib/data/catalog";
import { getSettings, publicContact, contactHref, yearsTrading } from "@/lib/settings";
import { requireAdmin } from "@/lib/session";
import PromoCarousel from "@/components/PromoCarousel";
import VehicleShortcuts from "@/components/VehicleShortcuts";
import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Pièces détachées auto en Tunisie — compatibilité vérifiée",
  description:
    "Trouvez la bonne pièce pour votre voiture : recherche par véhicule, par référence ou par symptôme. " +
    "Livraison 24h Grand Tunis, 48–72h en régions, paiement à la livraison.",
  path: "/",
});

export default async function HomePage() {
  const [sellers, settings, promos, campaigns, admin, shortcuts] = await Promise.all([
    getTopSellers(8),
    getSettings(),
    getActivePromotions("HERO"),
    getActivePromotions("CAMPAIGN"),
    requireAdmin(),
    getTopSubcategories(3),
  ]);
  const contact = publicContact(settings);
  const contactUrl = contactHref(contact);
  // Whole rows of four on a desktop: six cards left two holes in the second.
  const topSellers = sellers.length >= 8 ? sellers : sellers.slice(0, 4);

  return (
    <>
      {/* The order below is the customer's journey, not a list of everything
          the shop could say.

          1. Find my part   — the only job most visitors came to do
          2. Campaigns      — merchandising, after the job, never in front of it
          3. Browse         — for the shopper who would rather look than type
          4. Best sellers   — real sales data, once they know how to buy
          5. Why us / store — trust, at the point where they are deciding
          6. Help / B2B     — the ways out for everyone else

          Two things moved a long way. The brand board used to sit between
          the hero and the finder — as an auto-scrolling marquee — so the first
          interactive thing on the page was a strip of logos nobody came for.
          It is a still, clickable board now and sits with the vehicle board,
          where the two questions a parts shop is navigated by (which car,
          whose part) are asked next to each other. And the promotional grid used to be
          the very first thing above the hero, which made a parts shop open
          like a billboard. */}
      <Hero shortcuts={shortcuts} />
      <PartFinder contactUrl={contactUrl} />

      {/* One banner at a time, arrows to move between them.
          
          The deals used to render as a separate grid above this — a wide
          featured image with a two-column grid of smaller ones under it — so
          the same page carried promotional artwork in two different shapes in
          two different places. Everything the shop is currently pushing now
          goes through one carousel: the hero slots first, then the campaigns.
          
          Empty by default and invisible to shoppers until the shop uploads
          artwork in /admin/promotions — an admin sees a prompt there instead,
          so an empty band is discoverable without inventing a campaign that
          was never run. */}
      <PromoCarousel
        promos={[
          ...promos.map((p) => ({ ...p, kind: null })),
          ...campaigns,
        ]}
        manageHref={admin ? "/admin/promotions" : null}
      />

      {/* Two ways to browse, side by side and equally valid: by the car you
          drive, or by the kind of part you need. Neither is forced. */}
      <CategoryGrid />
      {/* The two boards a parts shop is navigated by, one after the other:
          which car, then whose part. They belong together — a shopper who
          knows neither reads both, and a shopper who came for "the Bosch one"
          finds it without scrolling past the whole home page. */}
      <VehicleShortcuts />
      <BrandBoard />
      {topSellers.length > 0 && (
        // min-w-0: this section is a flex child of <main>, and a flex item
        // refuses to shrink below its own content by default. The swipeable
        // row of top sellers inside it is deliberately wider than the screen,
        // and without this floor the section grew to fit it and took the
        // phone's whole layout viewport with it — the page rendered zoomed
        // out to 1172px, every other section along with it.
        <section id="produits" className="w-full min-w-0 mx-auto shell-w px-4 py-7 sm:py-10">
          <SectionHeading k="home.bestsellers" />
          <ProductGrid products={topSellers} scrollOnPhone />
        </section>
      )}
      <WhyUs years={yearsTrading(settings)} />
      <AppPromo />
      <section className="mx-auto grid w-full shell-w gap-4 px-4 pb-6 pt-2 sm:pb-10 lg:grid-cols-2">
        <NotFoundBand contactUrl={contactUrl} phone={contact.phone} />
        <B2BBand contactUrl={contactUrl} />
      </section>
    </>
  );
}
