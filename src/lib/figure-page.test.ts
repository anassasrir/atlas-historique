import { describe, expect, it } from "vitest";
import {
  contemporaryFigures,
  figureIdOf,
  figureQuery,
  figuresByCentury,
  lifeOverlap,
  midYear,
} from "./figure-page";
import type { FigureRecord } from "./map-layers";

const fig = (id: string, from: number, to: number, r: number, n = id): FigureRecord => ({
  id,
  at: [10, 20],
  n,
  from,
  to,
  life: [from, to],
  r,
});

const FIGURES = [
  fig("ibn-khaldoun", 1332, 1406, 169),
  fig("ibn-battuta", 1304, 1369, 120),
  fig("tamerlan", 1336, 1405, 150),
  fig("averroes", 1126, 1198, 160),
  fig("bref", 1401, 1404, 300),
  fig("hafez", 1325, 1390, 120),
];

describe("figure-page", () => {
  it("milieu de vie et adresse de la carte", () => {
    expect(midYear(FIGURES[0]!)).toBe(1369);
    expect(figureQuery(FIGURES[0]!)).toBe("annee=1369&z=6&c=10,20");
  });

  it("années communes", () => {
    expect(lifeOverlap(FIGURES[0]!, FIGURES[1]!)).toBe(38);
    expect(lifeOverlap(FIGURES[0]!, FIGURES[3]!)).toBe(0);
  });

  it("contemporains : au moins dix ans communs, les plus connus d'abord, puis par nom", () => {
    expect(contemporaryFigures(FIGURES, "ibn-khaldoun").map((f) => f.id)).toEqual([
      "tamerlan",
      "hafez",
      "ibn-battuta",
    ]);
    expect(contemporaryFigures(FIGURES, "ibn-khaldoun", 1)).toHaveLength(1);
    expect(contemporaryFigures(FIGURES, "inconnu")).toEqual([]);
  });

  it("groupés par siècle de naissance", () => {
    expect(figuresByCentury(FIGURES).map(([c, list]) => [c, list.map((f) => f.id)])).toEqual([
      [12, ["averroes"]],
      [14, ["ibn-battuta", "hafez", "ibn-khaldoun", "tamerlan"]],
      [15, ["bref"]],
    ]);
  });

  it("retrouve l'identifiant d'une ligne de fiche de dynastie", () => {
    const homonymes = [fig("a1", 1000, 1050, 1, "Ali"), fig("a2", 1100, 1150, 1, "Ali")];
    expect(figureIdOf(FIGURES, "hafez", 0)).toBe("hafez");
    expect(figureIdOf(homonymes, "Ali", 1100)).toBe("a2");
    expect(figureIdOf(homonymes, "Ali", 1200)).toBeNull();
    expect(figureIdOf(homonymes, "Omar", 1100)).toBeNull();
  });
});
