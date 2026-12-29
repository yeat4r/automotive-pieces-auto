import { NextRequest } from "next/server";
import { z } from "zod";
import { compareProducts } from "@/lib/data/jobs";
import { Cache, fail, guard, ok, preflight } from "../../../_lib/respond";

const slug = z.string().trim().min(1).max(160);
const id = z.string().trim().min(1).max(64);

const PUBLIC = { cache: Cache.catalogue, cors: true };

/** This part first, then up to three of the same kind to weigh it against (lib/data/jobs). */
export async function GET(request: NextRequest, context: { params: Promise<{ slug: string }> }) {
  return guard(
    async () => {
      const parsed = slug.safeParse((await context.params).slug);
      if (!parsed.success) return fail("bad_request", PUBLIC);
      const engine = request.nextUrl.searchParams.get("engine");
      const engineId = engine === null ? undefined : id.safeParse(engine);
      if (engineId && !engineId.success) return fail("bad_request", PUBLIC);
      const compared = await compareProducts(parsed.data, engineId?.success ? engineId.data : undefined);
      return compared ? ok(compared, PUBLIC) : fail("not_found", PUBLIC);
    },
    "products/[slug]/compare",
    PUBLIC,
  );
}

export const OPTIONS = preflight;
