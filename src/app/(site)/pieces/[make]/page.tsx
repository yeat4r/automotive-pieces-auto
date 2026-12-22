import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { listVehiclePages } from "@/lib/data/vehicles";
import Breadcrumbs from "@/components/Breadcrumbs";
import JsonLd from "@/components/JsonLd";
import { pageMeta, clampDescription } from "@/lib/seo";
import { makeLogo } from "@/lib/marks";
import { breadcrumbSchema, itemListSchema } from "@/lib/schema";

/**
 * The models of one make that the shop can supply.
 *
 * Exists mostly to make the tree navigable and the breadcrumb honest — a
 * crumb that links nowhere is worse than no crumb — but it also answers
 * "pièces Renault" on its own. Like the pages below it, it lists only models
 * with real parts behind them.
 */

type Params = Promise<{ make: string }>;

async function load(params: Params) {
  const { make } = await params;
  const brand = await prisma.vehicleMake.findUnique({ where: { slug: make } });
  if (!brand) return null;
  // Alphabetical, not by stock depth. The list is read by somebody hunting
  // for one specific model name, and "sorted by how many parts we happen to
  // carry" is an order only the shop understands.
  const models = (await listVehiclePages())
    .filter((v) => v.makeSlug === make)
    .sort((a, b) => a.modelName.localeCompare(b.modelName, "fr", { numeric: true }));
  if (models.length === 0) return null;
  return { brand, models, path: `/pieces/${make}` };
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const data = await load(params);
  if (!data) return { title: "Marque introuvable" };
  const { brand, models } = data;

  return pageMeta({
    title: `Pièces auto ${brand.name} — ${models.length} modèle${models.length > 1 ? "s" : ""}`,
    description: clampDescription(
      `Pièces détachées ${brand.name} : ${models.slice(0, 5).map((m) => m.modelName).join(", ")}. ` +
        `Compatibilité vérifiée par motorisation, livraison 24h Grand Tunis, paiement à la livraison.`,
    ),
    path: data.path,
  });
}

export default async function MakePage({ params }: { params: Params }) {
  const data = await load(params);
  if (!data) notFound();
  const { brand, models, path } = data;
  const logo = makeLogo(brand);

  const crumbs = [
    { name: "Accueil", path: "/" },
    { name: brand.name, path },
  ];

  return (
    <div className="w-full min-w-0 mx-auto shell-w px-4 py-6">
      <JsonLd data={breadcrumbSchema(crumbs)} />
      <JsonLd
        data={itemListSchema(
          models.map((m) => ({ name: `${brand.name} ${m.modelName}`, path: `${path}/${m.modelSlug}` })),
        )}
      />

      <div className="mb-3">
        <Breadcrumbs items={crumbs} />
      </div>

      <div className="mb-6 flex items-center gap-4 sm:gap-5">
        {logo && (
          <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full border border-navy-900/10 bg-white shadow-sm sm:h-20 sm:w-20">
            <Image src={logo} alt="" width={48} height={48} className="h-9 w-9 object-contain sm:h-11 sm:w-11" />
          </span>
        )}
        <div>
          <h1 className="font-heading text-xl font-extrabold uppercase leading-tight tracking-tight text-navy-950 sm:text-3xl">
            Pièces auto {brand.name}
          </h1>
          <p className="mt-1 text-sm text-gray-600 sm:text-base">Choisissez votre modèle.</p>
        </div>
      </div>

      {/* Somebody looking for their car is scanning for two things — the
          model's name and whether the years match the car on their drive. The
          years come from the vehicle record; a model whose years nobody has
          entered simply shows none, rather than a guessed range. */}
      <ul className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {models.map((m) => {
          const years = m.yearFrom ? `${m.yearFrom} – ${m.yearTo ?? "auj."}` : null;
          return (
            <li key={m.modelSlug}>
              <Link
                href={`${path}/${m.modelSlug}`}
                className="group flex min-h-[72px] items-center gap-3 rounded-xl border border-navy-900/10 bg-white px-4 py-3 transition hover:border-gold-500 hover:shadow-sm"
              >
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-navy-950 group-hover:text-red-600">
                    {brand.name} {m.modelName}
                  </span>
                  <span className="mt-0.5 block text-[13px] tabular-nums text-gray-600">
                    {years && <>{years} · </>}
                    {m.productCount} pièce{m.productCount > 1 ? "s" : ""}
                  </span>
                </span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true" className="rtl-flip shrink-0 text-navy-900/40 group-hover:text-red-600">
                  <path d="M8 5l8 7-8 7" />
                </svg>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
