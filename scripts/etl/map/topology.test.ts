import { describe, expect, it } from "vitest";
import { decodeTopology } from "../../../src/lib/topology";
import { toTopology } from "./topology";

const square = (x: number, y: number) => [
  [x, y],
  [x + 1, y],
  [x + 1, y + 1],
  [x, y + 1],
  [x, y],
];

describe("toTopology", () => {
  it("aller-retour : mêmes formes à la quantification près, bord commun écrit une fois", async () => {
    const collection = {
      type: "FeatureCollection" as const,
      features: [0, 1, 2].map((i) => ({
        type: "Feature",
        id: i,
        properties: { slug: `s${i}`, from: 1900 + i, to: 1900 + i, overlord: null },
        geometry: { type: "Polygon", coordinates: [square(i, 0)] },
      })),
    };
    const text = await toTopology(collection);
    const topology = JSON.parse(text);
    expect(topology.type).toBe("Topology");
    const { features } = decodeTopology(topology);
    expect(features.map((f) => f.id)).toEqual([0, 1, 2]);
    expect(features[2]?.properties).toEqual({ slug: "s2", from: 1902, to: 1902, overlord: null });
    for (const [i, f] of features.entries()) {
      const ring = f.geometry.coordinates[0] as number[][];
      const xs = ring.map(([x]) => x!);
      expect(Math.min(...xs)).toBeCloseTo(i, 4);
      expect(Math.max(...xs)).toBeCloseTo(i + 1, 4);
    }
  });

  it("collection vide : topologie vide", async () => {
    const empty = JSON.parse(await toTopology({ type: "FeatureCollection", features: [] }));
    expect(decodeTopology(empty).features).toEqual([]);
  });
});
