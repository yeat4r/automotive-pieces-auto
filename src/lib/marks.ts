/**
 * The real marks of the car makers, for a tile the shop has uploaded no
 * logo for — the same drawings the app carries
 * (its src/illustrations/marques.ts), from Simple Icons, released CC0. The
 * marks remain their owners' trademarks; they say which car a page is about.
 *
 * One ink, navy, so a row of them reads as this shop's page. An uploaded
 * logo always wins, and a maker with neither is set in type: never a drawn
 * stand-in.
 */
const MAKES = new Set(
  ("audi bmw chevrolet citroen dacia ds dsautomobiles fiat ford honda hyundai infiniti iveco jeep kia lada mahindra " +
    "mazda mg mini mitsubishi nissan opel peugeot porsche renault seat skoda smart subaru suzuki tata tesla toyota " +
    "volkswagen volvo").split(" "),
);

const key = (slug: string) =>
  slug
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

export function makeLogo(make: { slug: string; logoUrl?: string | null }): string | null {
  return make.logoUrl ?? (MAKES.has(key(make.slug)) ? `/images/marks/${key(make.slug)}.svg` : null);
}
