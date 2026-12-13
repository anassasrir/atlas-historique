import { describe, expect, it } from "vitest";
import type { Geometry, TerritoryFeature } from "./dynasty-page";
import { distanceKm, holders, nearby, ruledAt } from "./place-page";

const square = (x: number, y: number, size: number): Geometry => ({
  type: "Polygon",
  coordinates: [
    [
      [x, y],
      [x + size, y],
      [x + size, y + size],
      [x, y + size],
      [x, y],
    ],
  ],
});
const feature = (slug: string, from: number, to: number, g: Geometry): TerritoryFeature => ({
  properties: { slug, from, to },
  geometry: g,
});

const FEATURES = [
  feature("almoravides", 1060, 1099, square(0, 0, 10)),
  feature("almoravides", 1100, 1146, square(0, 0, 12)),
  feature("almohades", 1147, 1200, square(0, 0, 20)),
  feature("taifa", 1147, 1160, square(1, 1, 2)),
  feature("loin", 1000, 1300, square(50, 50, 1)),
];

describe("ruledAt", () => {
  it("la plus petite forme qui contient le point cette année-là", () => {
    expect(ruledAt(FEATURES, [2, 2], 1080)).toBe("almoravides");
    expect(ruledAt(FEATURES, [2, 2], 1150)).toBe("taifa");
    expect(ruledAt(FEATURES, [15, 15], 1150)).toBe("almohades");
  });

  it("aucun État : null", () => {
    expect(ruledAt(FEATURES, [2, 2], 1000)).toBeNull();
    expect(ruledAt(FEATURES, [30, 30], 1150)).toBeNull();
  });
});

describe("holders", () => {
  it("succession fusionnée des pouvoirs qui tiennent le point", () => {
    expect(holders(FEATURES, [2, 2])).toEqual([
      ["almoravides", 1060, 1146],
      ["taifa", 1147, 1160],
      ["almohades", 1161, 1200],
    ]);
  });

  it("aucune forme : liste vide", () => {
    expect(holders(FEATURES, [30, 30])).toEqual([]);
  });

  it("une lacune sépare deux périodes d'une même dynastie", () => {
    const gap = [feature("a", 1, 10, square(0, 0, 1)), feature("a", 20, 30, square(0, 0, 1))];
    expect(holders(gap, [0.5, 0.5])).toEqual([
      ["a", 1, 10],
      ["a", 20, 30],
    ]);
  });
});

describe("distances", () => {
  it("haversine : un degré de latitude fait environ 111 km", () => {
    expect(distanceKm([0, 0], [0, 1])).toBeCloseTo(111.2, 0);
  });

  it("éléments proches, du plus proche au plus lointain", () => {
    const items = [
      { id: "b", at: [0, 0.3] as [number, number] },
      { id: "a", at: [0, 0.1] as [number, number] },
      { id: "loin", at: [0, 2] as [number, number] },
    ];
    expect(nearby(items, [0, 0], 50).map((i) => i.id)).toEqual(["a", "b"]);
  });
});
