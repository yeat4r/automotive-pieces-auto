import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { describe, it } from "node:test";

import { makeLogo } from "./marks";
import { categoryPicture, familyRender, isIllustration, partPicture } from "./part-picture";

const seeded = "/images/parts-lineup.png";

describe("the picture of a part", () => {
  it("is the uploaded photograph first, then the path the shop typed", () => {
    assert.equal(partPicture({ imageUrl: seeded, images: [{ id: "a1" }], category: { slug: "filtres" } }), "/api/images/a1");
    assert.equal(partPicture({ imageUrl: "/mine.jpg", category: { slug: "filtres" } }), "/mine.jpg");
  });
  it("is otherwise its family's render, never the hero artwork", () => {
    assert.equal(partPicture({ imageUrl: seeded, category: { slug: "filtres-filtre-a-huile" } }), "/images/parts/filtres.webp");
    assert.equal(partPicture({ imageUrl: seeded, category: { slug: "etrier", parent: { slug: "freinage" } } }), "/images/parts/freinage.webp");
    assert.equal(partPicture({ imageUrl: seeded, category: { slug: "outillage" } }), "/api/part-icon/outillage.svg");
  });
  it("says when it is not this part", () => {
    assert.ok(isIllustration("/images/parts/freinage.webp") && isIllustration("/api/part-icon/x.svg"));
    assert.ok(!isIllustration("/api/images/a1"));
  });
  it("does not take one family for another", () => {
    assert.equal(familyRender("moteurs-electriques"), null);
    assert.equal(categoryPicture("freinage-etrier-de-frein"), "/api/part-icon/freinage-etrier-de-frein.svg");
  });
});

describe("the files", () => {
  it("exist for every render and every mark named", () => {
    const parts = readdirSync("public/images/parts").map((f) => f.replace(".webp", ""));
    assert.equal(parts.length, 16);
    for (const slug of parts) assert.equal(familyRender(slug), `/images/parts/${slug}.webp`);
    const marks = readdirSync("public/images/marks").map((f) => f.replace(".svg", ""));
    for (const slug of marks) assert.equal(makeLogo({ slug }), `/images/marks/${slug}.svg`);
    assert.equal(makeLogo({ slug: "citroën" }), "/images/marks/citroen.svg");
    assert.equal(makeLogo({ slug: "bmw", logoUrl: "/api/images/x" }), "/api/images/x");
    assert.equal(makeLogo({ slug: "inconnue" }), null);
  });
});
