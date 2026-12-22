import { describe, expect, it } from "vitest";
import { decodeTopology, type Topology } from "./topology";

/** Sortie de mapshaper pour un carré et un multipolygone qui partagent un bord. */
const quantized: Topology = {
  type: "Topology",
  arcs: [
    [
      [166667, 166667],
      [0, -166667],
    ],
    [
      [166667, 0],
      [-166667, 0],
      [0, 166667],
      [166667, 0],
    ],
    [
      [166667, 166667],
      [166666, 0],
      [0, -166667],
      [-166666, 0],
    ],
  ],
  transform: { scale: [0.000006, 0.000006], translate: [0, 0] },
  objects: {
    in: {
      type: "GeometryCollection",
      geometries: [
        { type: "Polygon", arcs: [[0, 1]], properties: { slug: "a", overlord: null }, id: 0 },
        { type: "MultiPolygon", arcs: [[[-1, 2]]], properties: { slug: "b" }, id: 1 },
        { type: null, properties: { slug: "vide" } },
      ],
    },
  },
};

const rounded = (ring: number[][]) =>
  ring.map(([x, y]) => [Math.round(x! * 100) / 100, Math.round(y! * 100) / 100]);

describe("decodeTopology", () => {
  it("arcs quantifiés, bord partagé parcouru à l'envers, propriétés et identifiants gardés", () => {
    const { features } = decodeTopology(quantized);
    expect(features).toHaveLength(2);
    const [a, b] = features;
    expect(a).toMatchObject({ id: 0, properties: { slug: "a", overlord: null } });
    expect(a?.geometry.type).toBe("Polygon");
    expect(rounded(a!.geometry.coordinates[0] as number[][])).toEqual([
      [1, 1],
      [1, 0],
      [0, 0],
      [0, 1],
      [1, 1],
    ]);
    expect(b?.geometry.type).toBe("MultiPolygon");
    expect(rounded((b!.geometry.coordinates as number[][][][])[0]![0]!)).toEqual([
      [1, 0],
      [1, 1],
      [2, 1],
      [2, 0],
      [1, 0],
    ]);
  });

  it("sans transformation : coordonnées telles quelles ; topologie vide", () => {
    const plain: Topology = {
      type: "Topology",
      arcs: [
        [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 0],
        ],
      ],
      objects: {
        x: { type: "GeometryCollection", geometries: [{ type: "Polygon", arcs: [[0]] }] },
      },
    };
    expect(decodeTopology(plain).features[0]).toEqual({
      type: "Feature",
      properties: {},
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [0, 0],
            [1, 0],
            [1, 1],
            [0, 0],
          ],
        ],
      },
    });
    expect(decodeTopology({ type: "Topology", arcs: [], objects: {} }).features).toEqual([]);
  });
});
