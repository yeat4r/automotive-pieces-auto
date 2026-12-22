/**
 * The picture of a part, wherever one is shown.
 *
 * In order: the photograph uploaded in /admin; a path the shop typed itself;
 * and failing both, the studio render of the part's *family* — the same
 * sixteen pictures the app carries (its assets/renders), so the two shops
 * look like one. A family added later has no render, and shows the line
 * drawing until somebody photographs it.
 *
 * A render says what kind of part this is, not what this part looks like. Any
 * page big enough to be read closely says so (`isIllustration`).
 *
 * One function because there were four: the basket and the order each had
 * their own and fell back to the hero artwork, so an air filter sat in the
 * basket under a can of engine oil.
 */
const RENDERS = [
  "allumage-prechauffage",
  "capteurs-et-sondes",
  "cardan-et-transmission",
  "carosserie",
  "climatisation",
  "courroie-tendeur-et-chaine",
  "demarrage-electrique",
  "direction-et-trains-roulants",
  "eclairage",
  "embrayage",
  "filtres",
  "freinage",
  "lubrifiant",
  "moteur",
  "refroidissement-moteur",
  "suspension",
];

/** What every seeded product points at: the hero artwork. A wrong picture on anything but the hero. */
const SEEDED_PLACEHOLDER = "/images/parts-lineup.png";

/** The render of a family, from its slug or one of its subcategories' ("filtres-filtre-a-huile"). */
export function familyRender(slug: string | null | undefined): string | null {
  if (!slug) return null;
  const family = RENDERS.find((r) => slug === r || slug.startsWith(`${r}-`));
  return family ? `/images/parts/${family}.webp` : null;
}

/**
 * The picture of a category's tile when the shop has uploaded none.
 *
 * A family gets its render. A subcategory keeps the line drawing: eight tiles
 * of Freinage each showing the same photographic disc would be saying that a
 * caliper looks like one.
 */
export function categoryPicture(slug: string): string {
  return RENDERS.includes(slug) ? `/images/parts/${slug}.webp` : `/api/part-icon/${slug}.svg`;
}

type Pictured = {
  imageUrl: string;
  images?: { id: string }[];
  category?: { slug: string; parent?: { slug: string } | null } | null;
};

export function partPicture(p: Pictured): string {
  const uploaded = p.images?.[0]?.id;
  if (uploaded) return `/api/images/${uploaded}`;
  if (p.imageUrl !== SEEDED_PLACEHOLDER || !p.category) return p.imageUrl;
  return familyRender(p.category.parent?.slug) ?? familyRender(p.category.slug) ?? `/api/part-icon/${p.category.slug}.svg`;
}

/** True for a picture of the kind of part, not of the part itself. */
export function isIllustration(src: string): boolean {
  return src.startsWith("/images/parts/") || src.startsWith("/api/part-icon/") || src === SEEDED_PLACEHOLDER;
}
