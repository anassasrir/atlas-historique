import { describe, expect, it } from "vitest";
import type { Atlas } from "../../../src/atlases/config";
import { clampYears, scopeAtlas } from "./scope";

const atlas = { slug: "europeen", spheres: ["european"], minYear: 476 } as unknown as Atlas;
const data = {
  polities: [
    { slug: "ottomans", wikidataId: "Q1", spheres: ["muslim", "european"] },
    { slug: "abbassides", wikidataId: "Q2", spheres: ["muslim"] },
  ],
  territories: [
    { properties: { slug: "ottomans", from: 1299, to: 1922 } },
    { properties: { slug: "abbassides", from: 750, to: 1258 } },
    { properties: { slug: "ottomans", from: 287, to: 400 } },
    { properties: { slug: "ottomans", from: 287, to: 509 } },
  ],
  graph: {
    entities: [
      { wikidataId: "Q10", spheres: ["european", "muslim"] },
      { wikidataId: "Q11", spheres: ["muslim"] },
      { wikidataId: "Q12", spheres: [] },
    ],
    relations: [
      { subject: "Q10", object: "Q2" },
      { subject: "Q11", object: "Q1" },
    ],
  },
  points: [
    { slug: "ottomans", inAtlas: true, from: 1299, to: 1922 },
    { slug: "abbassides", inAtlas: true, from: 750, to: 1258 },
    { slug: "aures", inAtlas: false, from: 484, to: 703 },
    { slug: "maghraouas", inAtlas: true, from: 610, to: 1070 },
  ],
};

describe("scopeAtlas", () => {
  it("garde les dynasties, territoires et entités de l'atlas", () => {
    const s = scopeAtlas(atlas, data);
    expect(s.polities.map((p) => p.slug)).toEqual(["ottomans"]);
    expect(s.territories.map((t) => t.properties.slug)).toEqual(["ottomans", "ottomans"]);
    expect(s.graph.entities.map((e) => e.wikidataId)).toEqual(["Q10"]);
  });

  it("relations : bouts connus seulement, dynasties de tout atlas comprises", () => {
    expect(scopeAtlas(atlas, data).graph.relations).toEqual([{ subject: "Q10", object: "Q2" }]);
  });

  it("repères d'une dynastie d'un autre atlas : en voisins", () => {
    expect(scopeAtlas(atlas, data).points.map((p) => p.inAtlas)).toEqual([
      true,
      false,
      false,
      false,
    ]);
  });

  it("entité sans sphère, repère hors du registre : atlas musulman seulement", () => {
    const muslim = { slug: "musulman", spheres: ["muslim"], minYear: 610 } as unknown as Atlas;
    expect(scopeAtlas(muslim, data).points.map((p) => p.inAtlas)).toEqual([
      true,
      true,
      false,
      true,
    ]);
    expect(scopeAtlas(muslim, data).graph.entities.map((e) => e.wikidataId)).toEqual([
      "Q10",
      "Q11",
      "Q12",
    ]);
  });

  it("territoires : dates ramenées au début de l'atlas, formes antérieures écartées", () => {
    expect(scopeAtlas(atlas, data).territories.map((t) => t.properties.from)).toEqual([1299, 476]);
  });

  it("repères : dates ramenées au début de l'atlas", () => {
    const muslim = { slug: "musulman", spheres: ["muslim"], minYear: 610 } as unknown as Atlas;
    expect(scopeAtlas(muslim, data).points.find((p) => p.slug === "aures")?.from).toBe(610);
    expect(scopeAtlas(atlas, data).points.find((p) => p.slug === "aures")?.from).toBe(484);
  });
});

describe("clampYears", () => {
  it("écarte ce qui finit avant et ramène le début", () => {
    const items = [
      { from: 400, to: 500 },
      { from: 500, to: 700 },
      { from: 650, to: 700 },
    ];
    expect(clampYears(items, 610)).toEqual([
      { from: 610, to: 700 },
      { from: 650, to: 700 },
    ]);
  });
});
