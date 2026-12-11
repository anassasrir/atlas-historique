import { existsSync, readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { POLITY_PALETTE } from "../../../src/lib/map-style";
import { assignColors, mapLand, mapPolities, mapTerritories, roundGeometry } from "./export";

const square = (x: number, y: number, size = 1) => [
  [x, y],
  [x + size, y],
  [x + size, y + size],
  [x, y + size],
  [x, y],
];

describe("roundGeometry", () => {
  it("arrondit et fusionne les sommets confondus", () => {
    const ring = [
      [0.00011, 0],
      [0.00012, 0],
      [1, 0],
      [1, 1],
      [0, 1],
      [0.00011, 0],
    ];
    expect(roundGeometry({ type: "Polygon", coordinates: [ring] })).toEqual({
      type: "Polygon",
      coordinates: [
        [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 1],
          [0, 0],
        ],
      ],
    });
  });

  it("retire les anneaux et polygones dégénérés", () => {
    const tiny = square(10, 10, 0.0001);
    expect(roundGeometry({ type: "Polygon", coordinates: [tiny] })).toBeNull();
    expect(roundGeometry({ type: "MultiPolygon", coordinates: [[tiny]] })).toBeNull();
    expect(roundGeometry({ type: "MultiPolygon", coordinates: [[tiny], [square(0, 0)]] })).toEqual({
      type: "MultiPolygon",
      coordinates: [[square(0, 0)]],
    });
  });
});

describe("mapTerritories", () => {
  it("garde les propriétés utiles, ajoute couleur et identifiant", () => {
    const geometry = { type: "Polygon" as const, coordinates: [square(0, 0)] };
    const built = { slug: "almoravides", from: 1040, to: 1147, control: "direct", overlord: null };
    const result = mapTerritories([
      { type: "Feature", properties: { ...built, ref: "x" } as typeof built, geometry },
      {
        type: "Feature",
        properties: built,
        geometry: { type: "Polygon", coordinates: [square(5, 5, 0.0001)] },
      },
      { type: "Feature", properties: { ...built, from: 1148, to: 1150 }, geometry },
    ]);
    expect(result.features).toHaveLength(2);
    expect(result.features.map((f) => f.id)).toEqual([0, 1]);
    expect(result.features[0]?.properties).toEqual({
      ...built,
      color: 0,
    });
  });
});

describe("assignColors", () => {
  const at = (slug: string, from: number, to: number, x: number) => ({
    type: "Feature" as const,
    properties: { slug, from, to, control: "direct", overlord: null },
    geometry: { type: "Polygon" as const, coordinates: [square(x, 0, 2)] },
  });

  it("donne des couleurs différentes à des voisines contemporaines", () => {
    const colors = assignColors([
      at("a", 1000, 1100, 0),
      at("b", 1050, 1200, 3),
      at("a", 1100, 1150, 1),
    ]);
    expect(colors.get("a")).toBe(0);
    expect(colors.get("b")).toBe(1);
  });

  it("réemploie une couleur loin dans l'espace ou dans le temps", () => {
    const colors = assignColors([
      at("a", 1000, 1100, 0),
      at("far", 1000, 1100, 50),
      at("later", 1200, 1300, 0),
    ]);
    expect(colors.get("far")).toBe(0);
    expect(colors.get("later")).toBe(0);
  });

  it("au-delà de la palette, prend la couleur la moins employée", () => {
    const crowd = POLITY_PALETTE.map((_, i) => at(`p${String(i).padStart(2, "0")}`, 1000, 1100, 0));
    const colors = assignColors([...crowd, at("z", 1000, 1100, 0), at("zz", 1000, 1100, 0)]);
    expect(colors.get("z")).toBe(0);
    expect(colors.get("zz")).toBe(1);
  });
});

describe("mapLand", () => {
  it("retire les propriétés", () => {
    const land = mapLand([
      {
        type: "Feature",
        properties: { scalerank: 1 },
        geometry: { type: "Polygon", coordinates: [square(0, 0)] },
      },
      {
        type: "Feature",
        properties: {},
        geometry: { type: "Polygon", coordinates: [square(0, 0, 0.0001)] },
      },
    ]);
    expect(land.features).toEqual([
      {
        type: "Feature",
        properties: {},
        geometry: { type: "Polygon", coordinates: [square(0, 0)] },
      },
    ]);
  });
});

describe("mapPolities", () => {
  it("indexe nom et dates par slug", () => {
    expect(
      mapPolities([
        { slug: "almoravides", name: { fr: "Almoravides" }, startYear: 1040, endYear: 1147 },
      ]),
    ).toEqual({ almoravides: { name: { fr: "Almoravides" }, start: 1040, end: 1147 } });
  });
});

// Les fichiers versionnés de public/atlas/ restent légers et cohérents.
describe.runIf(existsSync("public/atlas/musulman/territories.json"))("public/atlas", () => {
  const read = (path: string) => readFileSync(path, "utf8");

  it("territoires : moins de 400 Ko compressés, toutes les dynasties indexées", () => {
    const text = read("public/atlas/musulman/territories.json");
    expect(gzipSync(text).length).toBeLessThan(400 * 1024);
    const polities = JSON.parse(read("public/atlas/musulman/polities.json")) as Record<
      string,
      unknown
    >;
    const { features } = JSON.parse(text) as { features: { properties: { slug: string } }[] };
    expect(features.length).toBeGreaterThan(500);
    for (const { properties } of features) expect(polities).toHaveProperty(properties.slug);
  });

  it("fond de carte : moins de 600 Ko compressés", () => {
    expect(gzipSync(read("public/atlas/land.json")).length).toBeLessThan(600 * 1024);
  });
});
