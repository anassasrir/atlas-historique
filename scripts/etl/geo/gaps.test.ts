import { describe, expect, it } from "vitest";
import {
  bboxOf,
  blotsAt,
  contains,
  landGrid,
  renderGaps,
  trackGaps,
  type Geometry,
  type Shape,
} from "./gaps";

/** Anneau du rectangle [x0, x1] × [y0, y1]. */
const ring = (x0: number, y0: number, x1: number, y1: number) => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1],
  [x0, y0],
];
const rect = (x0: number, y0: number, x1: number, y1: number): Geometry => ({
  type: "Polygon",
  coordinates: [ring(x0, y0, x1, y1)],
});

const shape = (geometry: Geometry, name: string, atlas: boolean, from = 0, to = 100): Shape => ({
  geometry,
  name,
  atlas,
  from,
  to,
});

describe("géométrie", () => {
  it("boîte et appartenance, trous compris", () => {
    const holed: Geometry = {
      type: "MultiPolygon",
      coordinates: [[ring(0, 0, 4, 4), ring(1, 1, 2, 2)]],
    };
    expect(bboxOf(holed)).toEqual([0, 0, 4, 4]);
    expect(contains(holed, 3, 3)).toBe(true);
    expect(contains(holed, 1.5, 1.5)).toBe(false);
    expect(contains(holed, 5, 5)).toBe(false);
  });
});

describe("blotsAt", () => {
  // Terre de 20 × 10 degrés : atlas à l'ouest, voisin à l'est, vide entre les deux.
  const grid = landGrid([{ geometry: rect(0, 0, 20, 10) }], [0, 0, 20, 10]);

  it("relève la tache vide près de l'atlas, bordée par l'atlas et le voisin", () => {
    const blots = blotsAt(
      grid,
      [shape(rect(0, 0, 6, 10), "Almohades", true), shape(rect(9, 0, 20, 10), "Castille", false)],
      50,
      { reach: 4 },
    );
    expect(blots).toHaveLength(1);
    expect(blots[0]!.cells).toHaveLength(30);
    expect(blots[0]!.lon).toBeCloseTo(7.5);
    expect(blots[0]!.around).toEqual(["Almohades", "Castille"]);
  });

  it("ignore les formes hors de l'année, la mer, les terres loin de l'atlas et les petites taches", () => {
    const shapes = [
      shape(rect(0, 0, 2, 10), "Almohades", true),
      shape(rect(3, 0, 20, 10), "X", false, 0, 10),
    ];
    // En 50, le voisin X n'existe plus : vide de 2 à 6 (reach 4), au-delà trop loin de l'atlas.
    expect(blotsAt(grid, shapes, 50, { reach: 4 })[0]!.cells).toHaveLength(40);
    // En 5, X couvre tout : seule la colonne 2-3 est vide (10 cases), écartée sous 11 cases.
    expect(blotsAt(grid, shapes, 5, { reach: 4, minCells: 11 })).toEqual([]);
    // Sans atlas cette année-là : aucun vide.
    expect(blotsAt(grid, shapes, 200)).toEqual([]);
  });
});

describe("trackGaps", () => {
  const blot = (cells: number[], around: string[] = []) => ({ cells, lon: 1, lat: 2, around });

  it("prolonge une tache qui recouvre la précédente, en ouvre une autre sinon", () => {
    const gaps = trackGaps([
      { year: 750, blots: [blot([1, 2, 3], ["A"])] },
      { year: 760, blots: [blot([3, 4, 5, 6], ["B"]), blot([90, 91])] },
      { year: 770, blots: [] },
      { year: 780, blots: [blot([1])] },
    ]);
    expect(gaps.map((g) => [g.from, g.to, g.maxCells, g.around])).toEqual([
      [750, 760, 4, ["A", "B"]],
      [760, 760, 2, []],
      [780, 780, 1, []],
    ]);
  });

  it("deux taches qui recouvrent la même : la seconde ouvre un nouveau vide", () => {
    const gaps = trackGaps([
      { year: 1, blots: [blot([1, 2])] },
      { year: 2, blots: [blot([1]), blot([2])] },
    ]);
    expect(gaps.map((g) => [g.from, g.to])).toEqual([
      [1, 2],
      [2, 2],
    ]);
  });
});

describe("renderGaps", () => {
  it("tableau trié par étendue et durée, limité", () => {
    const md = renderGaps(
      [
        { from: 700, to: 700, maxCells: 10, lon: 1, lat: 2, around: [] },
        { from: 740, to: 790, maxCells: 30, lon: 2.25, lat: 31.5, around: ["Fihrides"] },
      ],
      10,
      1,
    );
    expect(md).toContain(
      "| 740-790 | 30 | 2.3, 31.5 | Fihrides | [carte](/fr/musulman?annee=740&z=5&c=2.3,31.5) |",
    );
    expect(md).not.toContain("| 700 |");
    expect(md).toContain("2 vides relevés ; 1 affichés.");
    const eu = renderGaps(
      [{ from: 900, to: 900, maxCells: 1, lon: 1, lat: 2, around: [] }],
      10,
      5,
      "europeen",
    );
    expect(eu).toContain("[carte](/fr/europeen?annee=900");
  });
});
