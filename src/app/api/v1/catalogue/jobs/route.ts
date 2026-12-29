import { NextRequest } from "next/server";
import { z } from "zod";
import { listJobs } from "@/lib/data/jobs";
import { Cache, fail, guard, ok, preflight } from "../../_lib/respond";

const id = z.string().trim().min(1).max(64);

const PUBLIC = { cache: Cache.catalogue, cors: true };

/**
 * The work this shop has parts for ("vidange", "freins"…), each with the
 * kinds of part it takes — lib/jobs. With `engine`, which of those kinds hold
 * a part confirmed for it.
 */
export async function GET(request: NextRequest) {
  return guard(
    async () => {
      const engine = request.nextUrl.searchParams.get("engine");
      const engineId = engine === null ? undefined : id.safeParse(engine);
      if (engineId && !engineId.success) return fail("bad_request", PUBLIC);
      return ok(await listJobs(engineId?.success ? engineId.data : undefined), PUBLIC);
    },
    "catalogue/jobs",
    PUBLIC,
  );
}

export const OPTIONS = preflight;
