import { getMegaMenu } from "@/lib/data/catalog";
import { getSettings, publicContact } from "@/lib/settings";
import { requireAdmin } from "@/lib/session";
import SectionHeading from "./SectionHeading";
import T from "./T";
import FamiliesTabs from "./FamiliesTabs";

export default async function CategoryGrid() {
  // An admin sees the whole catalogue, empty families included, so that adding
  // one is visibly something that happened. A shopper sees only what has parts
  // behind it. Same component, same page, two audiences.
  const admin = await requireAdmin();
  const [families, settings] = await Promise.all([getMegaMenu(!!admin), getSettings()]);
  const familiesForTabs = families.map((f) => ({
    slug: f.slug,
    name: f.name,
    imageUrl: f.imageUrl,
    productCount: f.productCount,
    children: f.children.map((c) => ({ slug: c.slug, name: c.name, imageUrl: c.imageUrl, count: c._count.products })),
  }));

  return (
    <section id="symptomes" className="mx-auto shell-w px-4 py-7 sm:py-10">
      {/* Counted from the tree that is actually rendered below, so the
          sentence and the tiles can never disagree. */}
      <SectionHeading
        k="families.title"
        sub={
          <T
            k="families.subtitle"
            vars={{
              families: familiesForTabs.length,
              products: familiesForTabs.reduce((n, f) => n + f.productCount, 0),
            }}
          />
        }
      />

      <FamiliesTabs families={familiesForTabs} admin={!!admin} whatsapp={publicContact(settings).whatsapp} />
    </section>
  );
}
