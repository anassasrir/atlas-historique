import { describe, expect, it } from "vitest";
import { cellRectangles, coveredCells, lastingCells, panelSpot, worldGrid } from "./area";

/** Carré fermé, de (west, south) à (east, north). */
const square = (west: number, south: number, east: number, north: number) => [
  [west, south],
  [west, north],
  [east, north],
  [east, south],
  [west, south],
];
const grid = worldGrid(10);
const cell = (lon: number, lat: number) =>
  Math.floor((lat + 90) / 10) * grid.columns + Math.floor((lon + 180) / 10);

describe("coveredCells", () => {
  it("rend les cases dont le centre est dans le polygone", () => {
    expect(coveredCells([square(0, 0, 20, 10)], grid).sort()).toEqual([cell(5, 5), cell(15, 5)]);
  });

  it("exclut les trous", () => {
    const cells = coveredCells([square(0, 0, 30, 10), square(10, 0, 20, 10)], grid);
    expect(cells.sort()).toEqual([cell(5, 5), cell(25, 5)]);
  });
});

describe("lastingCells", () => {
  const span = { start: 600, end: 900, every: 100, minYears: 200 };
  const holding = (from: number, to: number, west: number) => ({
    from,
    to,
    rings: [square(west, 0, west + 10, 10)],
  });

  it("garde les terres tenues assez longtemps, écarte une conquête brève", () => {
    const cells = lastingCells([holding(600, 750, 0), holding(600, 650, 50)], grid, span);
    expect([...cells]).toEqual([cell(5, 5)]);
  });

  it("compte une seule fois deux pouvoirs superposés", () => {
    expect(lastingCells([holding(600, 650, 0), holding(600, 650, 0)], grid, span).size).toBe(0);
  });

  it("garde les terres tenues à la dernière année", () => {
    expect([...lastingCells([holding(850, 900, 20)], grid, span)]).toEqual([cell(25, 5)]);
  });
});

describe("cellRectangles", () => {
  it("réunit les cases voisines d'une ligne et les élargit de la marge", () => {
    const cells = new Set([cell(5, 5), cell(15, 5), cell(35, 5)]);
    expect(cellRectangles(cells, grid, 1)).toEqual([
      square(-1, -1, 21, 11),
      square(29, -1, 41, 11),
    ]);
  });

  it("ferme un rectangle au bord est de la grille", () => {
    expect(cellRectangles(new Set([cell(175, 5)]), grid)).toEqual([square(170, 0, 180, 10)]);
  });
});

describe("place de l'encart", () => {
  const grid = worldGrid(1);
  /** Cases d'un rectangle (ouest, sud, est, nord). */
  const block = (w: number, s: number, e: number, n: number) =>
    new Set(
      coveredCells(
        [
          [
            [w, s],
            [e, s],
            [e, n],
            [w, n],
            [w, s],
          ],
        ],
        grid,
      ),
    );

  it("s'ouvre à côté de l'aire, sans la recouvrir", () => {
    const [lon, lat] = panelSpot(block(0, 0, 40, 40), grid, [-180, -60, 180, 80], [30, 20]);
    const [east, south] = [lon + 30, lat - 20];
    const overlaps = lon < 40 && east > 0 && south < 40 && lat > 0;
    expect(overlaps).toBe(false);
    // Au plus près : à moins de 10° de l'aire.
    expect(Math.max(0 - east, lon - 40, 0 - lat, south - 40)).toBeLessThanOrEqual(10);
  });

  it("reste dans le monde", () => {
    const [lon, lat] = panelSpot(block(150, 60, 179, 79), grid, [-180, -60, 180, 80], [30, 20]);
    expect(lon).toBeGreaterThanOrEqual(-180);
    expect(lon + 30).toBeLessThanOrEqual(180);
    expect(lat).toBeLessThanOrEqual(80);
    expect(lat - 20).toBeGreaterThanOrEqual(-60);
  });
});
