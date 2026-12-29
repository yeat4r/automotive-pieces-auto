import "server-only";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { choicesFor, comparable, findJob, JOB_MIN_KINDS, JOBS } from "@/lib/jobs";
import { appProductSelect, specRows, toAppProduct, type AppProduct } from "@/lib/data/app-catalog";
import { confirmedFitWhere, engineFuelOf, fitContext } from "@/lib/data/fitment";

/** Choices for one kind on the page of a job. The family's page has the rest. */
const CHOICES = 6;
/** Rows read per half (confirmed, others) before choosing: a bound, not a page. */
const READ = 240;

export type AppJobKind = { slug: string; name: string; familySlug: string };
export type AppJob = {
  id: string;
  /** The kinds of part the shop has something in, most needed first. */
  kinds: (AppJobKind & { /** At least one part of this kind is confirmed for the engine given. */ confirmed: boolean })[];
};
export type AppJobDetail = {
  id: string;
  kinds: (AppJobKind & {
    /** Every part of this kind on sale, whatever the car. */
    total: number;
    products: AppProduct[];
  })[];
};

/** A pack sits in a category without being that kind of part: "Pack Révision" is not an oil. */
async function packIds(): Promise<string[]> {
  return (await prisma.$queryRaw<{ id: string }[]>`SELECT id FROM "Product" WHERE active AND specs ? 'packContents' LIMIT 100`).map((r) => r.id);
}

/** What the shop's relevance puts first between two parts that fit alike. */
const RELEVANCE: Prisma.ProductOrderByWithRelationInput[] = [{ images: { _count: "desc" } }, { orderItems: { _count: "desc" } }, { priceSell: "asc" }, { id: "asc" }];

/**
 * The jobs this shop has parts for, for the app's rail. A kind with nothing
 * on sale is left out, and a job left with one kind is too: that is a
 * subcategory, and it has its own page.
 */
export async function listJobs(engineId?: string): Promise<AppJob[]> {
  const slugs = [...new Set(JOBS.flatMap((j) => j.kinds))];
  const packs = await packIds();
  const on = { active: true, id: { notIn: packs } } satisfies Prisma.ProductWhereInput;
  const fits = engineId ? confirmedFitWhere(engineId, await engineFuelOf(engineId)) : null;
  const [categories, confirmed] = await Promise.all([
    prisma.category.findMany({
      where: { slug: { in: slugs }, products: { some: on } },
      select: { slug: true, name: true, parent: { select: { slug: true } } },
    }),
    fits
      ? prisma.category.findMany({ where: { slug: { in: slugs }, products: { some: { AND: [on, fits] } } }, select: { slug: true } })
      : Promise.resolve([]),
  ]);
  const bySlug = new Map(categories.map((c) => [c.slug, c]));
  const sure = new Set(confirmed.map((c) => c.slug));
  return JOBS.map((job) => ({
    id: job.id,
    kinds: job.kinds.flatMap((slug) => {
      const c = bySlug.get(slug);
      return c ? [{ slug, name: c.name, familySlug: c.parent?.slug ?? c.slug, confirmed: sure.has(slug) }] : [];
    }),
  })).filter((job) => job.kinds.length >= JOB_MIN_KINDS);
}

/**
 * One job: for each kind of part, the few worth offering this car, best
 * first (lib/jobs `choicesFor`). A kind whose every part is known not to fit
 * is there with none, so the app can say so rather than say nothing.
 */
export async function getJob(id: string, engineId?: string): Promise<AppJobDetail | null> {
  const job = findJob(id);
  if (!job) return null;
  const packs = await packIds();
  const on = { active: true, id: { notIn: packs }, category: { slug: { in: job.kinds } } } satisfies Prisma.ProductWhereInput;
  const fits = engineId ? confirmedFitWhere(engineId, await engineFuelOf(engineId)) : null;
  const select = appProductSelect(engineId);
  const [categories, sure, others] = await Promise.all([
    prisma.category.findMany({
      where: { slug: { in: job.kinds } },
      select: { slug: true, name: true, parent: { select: { slug: true } }, _count: { select: { products: { where: { active: true, id: { notIn: packs } } } } } },
    }),
    // Read apart so that the parts confirmed for this car are never past the bound.
    fits ? prisma.product.findMany({ where: { AND: [on, fits] }, orderBy: RELEVANCE, take: READ, select }) : Promise.resolve([]),
    prisma.product.findMany({ where: fits ? { AND: [on, { NOT: fits }] } : on, orderBy: RELEVANCE, take: READ, select }),
  ]);
  const rows = [...sure, ...others];
  const fit = await fitContext(engineId, rows.map((r) => r.id));
  const byKind = new Map<string, AppProduct[]>();
  for (const row of rows) {
    const list = byKind.get(row.category.slug) ?? [];
    list.push(toAppProduct(row, engineId, fit));
    byKind.set(row.category.slug, list);
  }
  const bySlug = new Map(categories.map((c) => [c.slug, c]));
  const kinds = job.kinds.flatMap((slug) => {
    const c = bySlug.get(slug);
    const total = c?._count.products ?? 0;
    if (!c || !total) return [];
    return [{ slug, name: c.name, familySlug: c.parent?.slug ?? c.slug, total, products: choicesFor(byKind.get(slug) ?? [], CHOICES) }];
  });
  return { id: job.id, kinds };
}

/** Beside the part itself. Three fit a phone, two at a time. */
const COMPARED = 3;

export type AppCompared = AppProduct & {
  axle: "AVANT" | "ARRIERE" | null;
  side: "GAUCHE" | "DROITE" | null;
  specs: { label: string; value: string }[];
};

/**
 * This part, then up to three of the same kind worth weighing against it:
 * the same end of the car (lib/jobs `comparable`), not known not to fit it,
 * and to be had. What fits comes first, then the nearest in price, since the
 * choice between two pads is rarely between 40 and 400 dinars.
 */
export async function compareProducts(slug: string, engineId?: string): Promise<{ products: AppCompared[] } | null> {
  const select = { ...appProductSelect(engineId), specs: true, axle: true, side: true, categoryId: true } satisfies Prisma.ProductSelect;
  const me = await prisma.product.findFirst({ where: { slug, active: true }, select });
  if (!me) return null;
  const others = await prisma.product.findMany({
    where: { active: true, categoryId: me.categoryId, id: { notIn: [me.id, ...(await packIds())] } },
    orderBy: RELEVANCE,
    take: READ,
    select,
  });
  const rows = [me, ...others.filter((o) => comparable(me, o))];
  const fit = await fitContext(engineId, rows.map((r) => r.id));
  const [mine, ...rest] = rows.map((r) => ({ ...toAppProduct(r, engineId, fit), axle: r.axle, side: r.side, specs: specRows(r.specs) }));
  const near = rest.sort((a, b) => Math.abs(a.price - mine.price) - Math.abs(b.price - mine.price));
  return { products: [mine, ...choicesFor(near, COMPARED)] };
}
