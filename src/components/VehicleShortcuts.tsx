import Image from "next/image";
import Link from "next/link";
import { listVehicleMakePages } from "@/lib/data/vehicles";
import { makeLogo } from "@/lib/marks";
import SectionHeading from "./SectionHeading";

/**
 * "Which car?" as a row of manufacturer marks, on the home page.
 *
 * The finder above asks for make → model → engine, which is the precise path.
 * This is the fast one: the makes the catalogue actually covers, one tap each
 * into that make's models. It is also the only internal route into the
 * vehicle pages, which is what turns them from a sitemap entry into part of
 * the site.
 *
 * Makes, not models: somebody arrives knowing they drive a Renault long
 * before they can say which Clio, and the make page is where that is settled.
 *
 * Drawn as the app draws it: the mark in a white disc, the name under it — a
 * row to swipe on a phone, the whole board at once from 1024px, in one line
 * or two even ones. The marks are the real ones (lib/marks); a make with none
 * keeps its initial. Ordered by how deeply the shop covers each make, and
 * gone entirely if no vehicle has parts.
 */
export default async function VehicleShortcuts({ take = 20 }: { take?: number }) {
  const makes = (await listVehicleMakePages()).slice(0, take);
  if (makes.length === 0) return null;
  const columns = makes.length <= 10 ? Math.max(makes.length, 6) : Math.ceil(makes.length / 2);

  return (
    <section className="mx-auto w-full min-w-0 shell-w px-4 py-7 sm:py-10">
      <SectionHeading k="home.makes" />
      <ul
        className="no-scrollbar -mx-4 flex gap-1 overflow-x-auto px-4 pb-1 pt-1 [scroll-padding-inline:1rem] [scroll-snap-type:x_proximity] lg:mx-0 lg:grid lg:grid-cols-[repeat(var(--columns),minmax(0,1fr))] lg:gap-y-6 lg:overflow-visible lg:px-0"
        style={{ "--columns": columns } as React.CSSProperties}
      >
        {makes.map((m) => {
          const logo = makeLogo(m);
          return (
            <li key={m.slug} className="w-[84px] shrink-0 [scroll-snap-align:start] lg:w-auto">
              <Link href={`/pieces/${m.slug}`} className="group flex flex-col items-center gap-2 rounded-xl text-center">
                <span className="grid h-[68px] w-[68px] place-items-center rounded-full border border-navy-900/10 bg-white shadow-sm transition group-hover:-translate-y-0.5 group-hover:border-gold-500 group-hover:shadow-md motion-reduce:transition-none lg:h-20 lg:w-20">
                  {logo ? (
                    <Image src={logo} alt="" width={44} height={44} className="h-9 w-9 object-contain lg:h-11 lg:w-11" />
                  ) : (
                    <span aria-hidden="true" className="font-heading text-xl font-extrabold text-navy-900">
                      {m.name.charAt(0)}
                    </span>
                  )}
                </span>
                <span className="w-full truncate text-[13px] font-semibold text-navy-900 group-hover:text-red-600">{m.name}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
