import { describe, expect, it } from "vitest";
import type { Atlas } from "../../../src/atlases/config";
import { clampYears, inAtlasExtent, scopeAtlas } from "./scope";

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

describe("scopeAtlas : atlas d'une religion", () => {
  it("un État converti n'entre qu'à l'année de sa conversion", () => {
    const christian = { slug: "chretien", spheres: ["christian"], minYear: 30 } as unknown as Atlas;
    const scoped = scopeAtlas(christian, {
      ...data,
      polities: [
        {
          slug: "rome",
          wikidataId: "Q3",
          spheres: ["european", "christian"],
          religionSince: { christian: 380 },
        },
        { slug: "byzance", wikidataId: "Q4", spheres: ["christian"] },
      ],
      territories: [
        { properties: { slug: "rome", from: -27, to: 300 } },
        { properties: { slug: "rome", from: 300, to: 395 } },
        { properties: { slug: "byzance", from: 395, to: 1453 } },
      ],
    });
    expect(scoped.territories.map((t) => [t.properties.slug, t.properties.from])).toEqual([
      ["rome", 380],
      ["byzance", 395],
    ]);
  });
});

describe("scopeAtlas : fin dans l'atlas d'une religion", () => {
  it("formes coupées à la dernière année, formes postérieures écartées", () => {
    const jewish = { slug: "juif", spheres: ["jewish"], minYear: -1050 } as unknown as Atlas;
    const scoped = scopeAtlas(jewish, {
      ...data,
      polities: [
        {
          slug: "himyar",
          wikidataId: "Q5",
          spheres: ["asian", "jewish"],
          religionSince: { jewish: 380 },
          religionUntil: { jewish: 525 },
        },
      ],
      territories: [
        { properties: { slug: "himyar", from: 300, to: 400 } },
        { properties: { slug: "himyar", from: 500, to: 550 } },
        { properties: { slug: "himyar", from: 530, to: 576 } },
      ],
    });
    expect(scoped.territories.map((t) => [t.properties.from, t.properties.to])).toEqual([
      [380, 400],
      [500, 525],
    ]);
  });
});

describe("scopeAtlas : période de l'atlas", () => {
  it("écarte événements et personnages finis avant le début de l'atlas, garde les lieux", () => {
    const graph = {
      entities: [
        { wikidataId: "Q1", spheres: ["european"], kind: "event", startYear: 256 },
        { wikidataId: "Q2", spheres: ["european"], kind: "event", startYear: 530 },
        { wikidataId: "Q3", spheres: ["european"], kind: "figure", startYear: 440, endYear: 480 },
        { wikidataId: "Q4", spheres: ["european"], kind: "figure", startYear: 300, endYear: 360 },
        { wikidataId: "Q5", spheres: ["european"], kind: "place", startYear: 100 },
        { wikidataId: "Q6", spheres: ["european"], kind: "event", startYear: null },
      ],
      relations: [],
    };
    expect(scopeAtlas(atlas, { ...data, graph }).graph.entities.map((e) => e.wikidataId)).toEqual([
      "Q2",
      "Q3",
      "Q5",
      "Q6",
    ]);
  });
});

describe("scopeAtlas : bataille placée par sa sphère et le cadre de l'atlas", () => {
  const regions: Record<string, [number, number, number, number]> = {
    musulman: [-30, -40, 150, 65],
    ameriques: [-170, -60, -25, 84],
  };
  const graph = {
    entities: [
      // Bataille de l'Empire portugais (Amériques) au Kenya.
      {
        wikidataId: "Q1",
        spheres: ["americas"],
        kind: "event",
        startYear: 1696,
        location: [39.7, -4],
      },
      // Bataille au Brésil, même empire.
      {
        wikidataId: "Q2",
        spheres: ["americas"],
        kind: "event",
        startYear: 1630,
        location: [-35, -8],
      },
      // Bataille ottomane : sphère musulmane, dans le cadre.
      {
        wikidataId: "Q3",
        spheres: ["muslim"],
        kind: "event",
        startYear: 1529,
        location: [16.4, 48.2],
      },
      // Mont-Cassin : monument lié à une bataille des États-Unis, hors du cadre des Amériques.
      {
        wikidataId: "Q4",
        spheres: ["americas"],
        kind: "place",
        subtype: "monument",
        startYear: 530,
        location: [13.8, 41.5],
      },
    ],
    relations: [],
  };
  const ids = (slug: string) =>
    scopeAtlas(
      {
        slug,
        spheres: slug === "musulman" ? ["muslim"] : ["americas"],
        minYear: 250,
      } as unknown as Atlas,
      { ...data, graph },
      regions[slug],
    ).graph.entities.map((e) => e.wikidataId);

  it("une bataille ou un monument hors du cadre d'un atlas n'y figure pas, même avec sa sphère", () => {
    expect(ids("musulman")).toEqual(["Q3"]);
    expect(ids("ameriques")).toEqual(["Q2"]);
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

describe("inAtlasExtent", () => {
  it("garde les repères et les zones qui ont un siège dans la zone de l'atlas", () => {
    const points = [
      { slug: "maghraouas", lon: -5, lat: 34 },
      { slug: "comanches", lon: -101.5, lat: 34 },
    ];
    const zones = points.map(({ slug }) => ({ properties: { slug } }));
    const local = inAtlasExtent(points, zones, [-20, -15, 142, 74]);
    expect(local.points.map((p) => p.slug)).toEqual(["maghraouas"]);
    expect(local.zones.map((z) => z.properties.slug)).toEqual(["maghraouas"]);
  });
});
