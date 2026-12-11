import { describe, expect, it } from "vitest";
import type { ClioFeature } from "./cliopatria";
import {
  bbox,
  boxesNear,
  byCentury,
  centuriesOf,
  partitionByExtent,
  sampleSlices,
  splitAt,
  selectNeighbours,
} from "./neighbours";

const square = (x: number, y: number, size = 2) => ({
  type: "Polygon" as const,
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

const clio = (
  Name: string,
  FromYear: number,
  ToYear: number,
  x: number,
  extra: Partial<ClioFeature["properties"]> & { Area?: number } = {},
) => ({
  type: "Feature" as const,
  properties: {
    Name,
    FromYear,
    ToYear,
    Type: "POLITY" as const,
    Wikidata: "Q12544",
    Components: "",
    Area: 100_000,
    ...extra,
  },
  geometry: square(x, 0),
});

describe("bbox et boxesNear", () => {
  it("calcule l'emprise d'un polygone et d'un multipolygone", () => {
    expect(bbox(square(1, 2))).toEqual([1, 2, 3, 4]);
    expect(
      bbox({
        type: "MultiPolygon",
        coordinates: [square(0, 0).coordinates, square(10, 5).coordinates],
      }),
    ).toEqual([0, 0, 12, 7]);
  });

  it("deux emprises sont proches à la marge près", () => {
    expect(boxesNear([0, 0, 2, 2], [4, 0, 6, 2], 3)).toBe(true);
    expect(boxesNear([0, 0, 2, 2], [6, 0, 8, 2], 3)).toBe(false);
    expect(boxesNear([0, 0, 2, 2], [0, 6, 2, 8], 3)).toBe(false);
  });
});

describe("selectNeighbours", () => {
  const atlas = [{ box: bbox(square(0, 0)), from: 700, to: 800 }];
  const options = { minYear: 610, margin: 3, minAreaKm2: 20_000 };

  it("garde les États proches et contemporains, hors de l'atlas", () => {
    const result = selectNeighbours(
      [
        clio("(Byzantine Empire)", 500, 900, 4),
        clio("Far Kingdom", 700, 800, 40),
        clio("Later Kingdom", 900, 1000, 4),
        clio("Tiny Duchy", 700, 800, 4, { Area: 500 }),
        clio("Umayyad Caliphate", 700, 750, 0),
        clio("Ancient", 100, 600, 4),
        clio("Alliance", 700, 800, 4, { Type: "RELATION" }),
        clio("No id", 700, 800, 4, { Wikidata: "" }),
      ],
      atlas,
      new Set(["Umayyad Caliphate"]),
      options,
    );
    expect(result.map((n) => n.properties)).toEqual([
      { name: "Byzantine Empire", wikidata: "Q12544", from: 610, to: 900 },
      { name: "No id", wikidata: null, from: 700, to: 800 },
    ]);
  });

  it("ignore les formes sans géométrie ou sans surface", () => {
    const noGeometry = { ...clio("Ghost", 700, 800, 4), geometry: null };
    const noArea = clio("Unknown", 700, 800, 4, { Area: undefined });
    expect(selectNeighbours([noGeometry, noArea], atlas, new Set(), options)).toEqual([]);
  });
});

describe("centuriesOf et byCentury", () => {
  it("liste les siècles couverts", () => {
    expect(centuriesOf(610, 610)).toEqual([600]);
    expect(centuriesOf(650, 820)).toEqual([600, 700, 800]);
  });

  it("met une forme dans chaque siècle qu'elle couvre", () => {
    const a = { properties: { from: 650, to: 720 } };
    const b = { properties: { from: 700, to: 700 } };
    const chunks = byCentury([a, b]);
    expect(chunks.get(600)).toEqual([a]);
    expect(chunks.get(700)).toEqual([a, b]);
  });
});

describe("partitionByExtent", () => {
  const state = (name: string, x: number, size: number) => ({
    properties: { name, wikidata: null, from: 1950, to: 1960 },
    geometry: square(x, 0, size),
  });

  it("classe un État par la plus grande de ses formes", () => {
    const { compact, wide } = partitionByExtent(
      [state("Israel", 34, 3), state("Empire", 0, 3), state("Empire", 0, 40)],
      12,
    );
    expect(compact.map((f) => f.properties.name)).toEqual(["Israel"]);
    expect(wide).toHaveLength(2);
  });
});

describe("splitAt", () => {
  const slice = (from: number, to: number) => ({ properties: { name: "A", from, to } });

  it("coupe les tranches à cheval et range les autres de part et d'autre", () => {
    const { before, after } = splitAt(
      [slice(1850, 1899), slice(1890, 1925), slice(1967, 1982)],
      1900,
    );
    expect(before.map((f) => [f.properties.from, f.properties.to])).toEqual([
      [1850, 1899],
      [1890, 1899],
    ]);
    expect(after.map((f) => [f.properties.from, f.properties.to])).toEqual([
      [1900, 1925],
      [1967, 1982],
    ]);
  });
});

describe("sampleSlices", () => {
  const slice = (name: string, from: number, to: number) => ({ properties: { name, from, to } });

  it("garde la tranche en vigueur à chaque pas, prolongée jusqu'au suivant", () => {
    const result = sampleSlices(
      [
        slice("A", 1801, 1803),
        slice("A", 1804, 1812),
        slice("A", 1813, 1825),
        slice("B", 1700, 1700),
      ],
      10,
    );
    expect(result.map((r) => r.properties)).toEqual([
      { name: "A", from: 1801, to: 1809 },
      { name: "A", from: 1810, to: 1819 },
      { name: "A", from: 1820, to: 1825 },
      { name: "B", from: 1700, to: 1700 },
    ]);
  });

  it("fusionne une même tranche sur plusieurs pas et ne comble pas les trous", () => {
    const result = sampleSlices([slice("A", 700, 735), slice("A", 760, 770)], 10);
    expect(result.map((r) => [r.properties.from, r.properties.to])).toEqual([
      [700, 735],
      [760, 770],
    ]);
  });
});
