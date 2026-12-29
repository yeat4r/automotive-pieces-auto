import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

import { choicesFor, comparable, findJob, JOB_MIN_KINDS, JOBS } from "./jobs";

const part = (over: Partial<Parameters<typeof choicesFor>[0][number]> & { id: string }) => ({
  fitment: "UNKNOWN" as const,
  fitmentReason: null,
  availability: "IN_STOCK" as const,
  price: 10,
  ...over,
});

describe("the jobs", () => {
  it("have ids the app can put words to, and enough kinds to be a job", () => {
    assert.equal(new Set(JOBS.map((j) => j.id)).size, JOBS.length);
    for (const job of JOBS) {
      assert.match(job.id, /^[a-z]+$/);
      assert.ok(job.kinds.length >= JOB_MIN_KINDS);
      assert.equal(new Set(job.kinds).size, job.kinds.length);
    }
    assert.equal(findJob("vidange")?.kinds[0], "lubrifiant-huile-moteur");
    assert.equal(findJob("inconnu"), undefined);
  });
  it("name subcategories the shop's taxonomy has", () => {
    const seed = readFileSync("prisma/seed.ts", "utf8");
    const slug = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    // The seed spells each family and its subcategories; the slugs are made of the two.
    const words = new Set([...seed.matchAll(/"([^"\n]{3,80})"/g)].map((m) => slug(m[1])));
    const missing = JOBS.flatMap((j) => j.kinds).filter((kind) => {
      const cuts = [...kind.matchAll(/-/g)].map((m) => m.index!);
      return !cuts.some((at) => words.has(kind.slice(0, at)) && words.has(kind.slice(at + 1)));
    });
    assert.deepEqual(missing, []);
  });
});

describe("what is offered for one kind", () => {
  it("puts what fits first, then a lead, then the shelf, and keeps the shop's order between equals", () => {
    const got = choicesFor(
      [
        part({ id: "unchecked" }),
        part({ id: "lead", fitmentReason: "SAME_ENGINE_CODE" }),
        part({ id: "fits-later", fitment: "FITS", availability: "ON_ORDER" }),
        part({ id: "fits", fitment: "FITS" }),
        part({ id: "unchecked-2" }),
      ],
      4,
    );
    assert.deepEqual(got.map((p) => p.id), ["fits", "fits-later", "lead", "unchecked"]);
  });
  it("never offers a part known not to fit, nor one the shop cannot supply", () => {
    assert.deepEqual(choicesFor([part({ id: "a", fitment: "DOES_NOT_FIT" }), part({ id: "b", fitment: "FITS", availability: "UNAVAILABLE" })], 5), []);
  });
});

describe("what can be compared", () => {
  const p = (name: string, axle: "AVANT" | "ARRIERE" | null = null, side: "GAUCHE" | "DROITE" | null = null) => ({ name, axle, side });
  it("is the same end of the car, by the shop's fields first", () => {
    assert.ok(!comparable(p("Disque TRW", "AVANT"), p("Disque FEBI", "ARRIERE")));
    assert.ok(comparable(p("Disque arrière TRW", "AVANT"), p("Disque FEBI", "AVANT")), "a field outranks a name");
  });
  it("and by the names only to leave one out", () => {
    assert.ok(!comparable(p("Plaquettes de frein avant TRW"), p("Plaquettes de frein arrière SACHS")));
    assert.ok(!comparable(p("Phare avant droit VALEO"), p("Phare avant gauche DEPO")));
    assert.ok(comparable(p("Plaquettes de frein avant TRW"), p("Plaquettes FERODO")));
    assert.ok(comparable(p("Pack Freinage avant + arrière"), p("Plaquettes de frein avant TRW")), "both ends is not the other end");
  });
});
