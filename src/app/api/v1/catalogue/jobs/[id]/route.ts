import { NextRequest } from "next/server";
import { z } from "zod";
import { getJob } from "@/lib/data/jobs";
import { Cache, fail, guard, ok, preflight } from "../../../_lib/respond";

const id = z.string().trim().min(1).max(64);

const PUBLIC = { cache: Cache.catalogue, cors: true };

/** One job: for each kind of part it takes, the few worth offering this car, best first. */
export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  return guard(
    async () => {
      const job = id.safeParse((await context.params).id);
      if (!job.success) return fail("bad_request", PUBLIC);
      const engine = request.nextUrl.searchParams.get("engine");
      const engineId = engine === null ? undefined : id.safeParse(engine);
      if (engineId && !engineId.success) return fail("bad_request", PUBLIC);
      const detail = await getJob(job.data, engineId?.success ? engineId.data : undefined);
      return detail ? ok(detail, PUBLIC) : fail("not_found", PUBLIC);
    },
    "catalogue/jobs/[id]",
    PUBLIC,
  );
}

export const OPTIONS = preflight;
