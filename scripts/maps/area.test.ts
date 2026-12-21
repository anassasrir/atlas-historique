import { describe, expect, it } from "vitest";
import { cellRectangles, coveredCells, lastingCells, worldGrid } from "./area";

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
