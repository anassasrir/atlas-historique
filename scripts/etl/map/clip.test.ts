import { describe, expect, it } from "vitest";
import { clipRing, clipToBox, eraseBoxes } from "./clip";

type Ring = [number, number][];
const square = (x: number, y: number, size: number): Ring => [
  [x, y],
  [x + size, y],
  [x + size, y + size],
  [x, y + size],
  [x, y],
];
const polygon = (rings: Ring[]) => ({ type: "Polygon" as const, coordinates: rings });
const BOX = [0, 30, 50, 70] as const;

describe("clipRing", () => {
  it("coupe un carré à cheval sur le bord ouest", () => {
    const ring = clipRing(square(-10, 40, 20), BOX)!;
    const xs = ring.map(([x]) => x);
    expect(Math.min(...xs)).toBe(0);
    expect(Math.max(...xs)).toBe(10);
    expect(ring[0]).toEqual(ring[ring.length - 1]);
  });

  it("anneau hors du cadre : null", () => {
    expect(clipRing(square(100, 0, 5), BOX)).toBeNull();
  });

  it("coupe aux quatre bords", () => {
    const ring = clipRing(square(-10, 20, 100), BOX)!;
    expect(new Set(ring.map((p) => p.join(",")))).toEqual(
      new Set(["0,30", "50,30", "50,70", "0,70"]),
    );
  });
});

describe("clipToBox", () => {
  it("garde l'ordre, rend telles quelles les formes dans le cadre, écarte les autres", () => {
    const inner = { properties: { slug: "c" }, geometry: polygon([square(5, 40, 1)]) };
    const features = [
      { properties: { slug: "a" }, geometry: polygon([square(-10, 40, 20)]) },
      { properties: { slug: "b" }, geometry: polygon([square(100, 0, 5)]) },
      inner,
    ];
    const clipped = clipToBox(features, BOX);
    expect(clipped.map((f) => f.properties.slug)).toEqual(["a", "c"]);
    expect(clipped[1]).toBe(inner);
  });

  it("multipolygone : parties hors cadre retirées, trous découpés", () => {
    const feature = {
      properties: {},
      geometry: {
        type: "MultiPolygon" as const,
        coordinates: [[square(-10, 40, 20), square(-5, 45, 10)], [square(100, 0, 5)]],
      },
    };
    const [clipped] = clipToBox([feature], BOX);
    expect(clipped!.geometry.type).toBe("Polygon");
    expect(clipped!.geometry.coordinates).toHaveLength(2);
  });

  it("multipolygone entièrement dans le cadre : inchangé", () => {
    const feature = {
      properties: {},
      geometry: {
        type: "MultiPolygon" as const,
        coordinates: [[square(5, 40, 1)], [square(8, 40, 1)]],
      },
    };
    expect(clipToBox([feature], BOX)[0]).toBe(feature);
  });
});

describe("eraseBoxes", () => {
  const square = (slug: string, [w, s, e, n]: number[]) => ({
    properties: { slug },
    geometry: {
      type: "Polygon" as const,
      coordinates: [
        [
          [w, s],
          [e, s],
          [e, n],
          [w, n],
          [w, s],
        ] as [number, number][],
      ],
    },
  });

  it("retire les rectangles, garde les propriétés, supprime les formes entièrement retirées", async () => {
    const out = await eraseBoxes(
      [square("egypte", [25, 22, 40, 32]), square("arabie", [36, 15, 50, 30])],
      [[35, 12.6, 66, 42]],
    );
    expect(out.map((f) => f.properties.slug)).toEqual(["egypte"]);
    const xs = out[0]!.geometry.coordinates.flat(2).filter((_, i) => i % 2 === 0) as number[];
    expect(Math.max(...xs)).toBe(35);
  });

  it("sans rectangle : formes inchangées", async () => {
    const a = square("a", [0, 0, 1, 1]);
    expect(await eraseBoxes([a], [])).toEqual([a]);
  });
});
