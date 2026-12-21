import { describe, expect, it } from "vitest";
import type { PolygonGeometry } from "../geo/types";
import {
  COAST_KM,
  LIFE_SPAN,
  contains,
  distanceKm,
  lifeSpan,
  linkFigures,
  type TerritoryLike,
} from "./figures";

/** Carré de côté `size` degrés, coin bas-gauche en (x, y). */
const square = (x: number, y: number, size: number): number[][] => [
  [x, y],
  [x + size, y],
  [x + size, y + size],
  [x, y + size],
  [x, y],
];
const polygon = (...rings: number[][][]): PolygonGeometry => ({
  type: "Polygon",
  coordinates: rings,
});

describe("contains", () => {
  const donut = polygon(square(0, 0, 10), square(4, 4, 2));

  it("dans la forme, hors des trous", () => {
    expect(contains(donut, [1, 1])).toBe(true);
    expect(contains(donut, [5, 5])).toBe(false);
    expect(contains(donut, [11, 1])).toBe(false);
  });

  it("multipolygone : une des parties", () => {
    const multi = {
      type: "MultiPolygon" as const,
      coordinates: [[square(0, 0, 1)], [square(5, 5, 1)]],
    };
    expect(contains(multi, [5.5, 5.5])).toBe(true);
    expect(contains(multi, [3, 3])).toBe(false);
    expect(contains({ type: "MultiPolygon", coordinates: [[]] }, [0, 0])).toBe(false);
  });
});

describe("distanceKm", () => {
  it("distance au bord le plus proche", () => {
    // 0,1° de longitude à l'équateur : 11 km environ.
    expect(distanceKm(polygon(square(0, 0, 1)), [1.1, 0.5])).toBeCloseTo(11.1, 0);
    expect(distanceKm(polygon(square(0, 0, 1)), [0.5, 0.5])).toBeCloseTo(55.3, 0);
  });

  it("un segment de longueur nulle compte comme un point", () => {
    expect(
      distanceKm(
        polygon([
          [0, 0],
          [0, 0],
        ]),
        [0, 0.1],
      ),
    ).toBeCloseTo(11.1, 0);
  });
});

describe("lifeSpan", () => {
  it("complète une date manquante ; null sans dates", () => {
    expect(lifeSpan({ startYear: 1304, endYear: 1369 })).toEqual([1304, 1369]);
    expect(lifeSpan({ startYear: 1000, endYear: null })).toEqual([1000, 1000 + LIFE_SPAN]);
    expect(lifeSpan({ startYear: null, endYear: 1000 })).toEqual([1000 - LIFE_SPAN, 1000]);
    expect(lifeSpan({ startYear: null, endYear: null })).toBeNull();
  });

  it("une personne vivante est affichée jusqu'à aujourd'hui", () => {
    const now = new Date().getFullYear();
    expect(lifeSpan({ startYear: now - 80, endYear: null })).toEqual([now - 80, now]);
  });
});

describe("linkFigures", () => {
  const territory = (
    slug: string,
    from: number,
    to: number,
    geometry: PolygonGeometry,
    beyondEnd?: number,
  ): TerritoryLike => ({
    properties: { slug, from, to, ...(beyondEnd === undefined ? {} : { beyondEnd }) },
    geometry,
  });
  const west = polygon(square(0, 0, 10));
  const territories = [
    territory("ancien", 0, 1100, west),
    territory("milieu", 1300, 1340, west),
    territory("mort", 1360, 1370, west),
    territory("prolonge", 1300, 1400, polygon(square(20, 0, 5)), 1250),
    territory("jeunesse", 1150, 1200, polygon(square(30, 0, 5))),
  ];
  const figure = (
    wikidataId: string,
    startYear: number | null,
    endYear: number | null,
    location: [number, number] | null,
  ) => ({ wikidataId, startYear, endYear, location });

  const links = linkFigures(
    [
      figure("Q1", 1304, 1369, [5, 5]),
      figure("Q2", 1320, 1370, [5, 5]),
      figure("Q3", 1130, 1250, [32, 2]),
      figure("Q4", 1320, 1380, [22, 2]),
      figure("Q5", null, null, [5, 5]),
      figure("Q6", 1000, 1050, null),
      figure("Q7", 1000, 1050, [10.1, 5]),
      figure("Q8", 1000, 1050, [12, 5]),
      figure("Q9", 2000, null, [5, 5]),
      { ...figure("Q10", 571, 632, [39.6, 24.5]), polity: null },
      { ...figure("Q11", 1882, 1963, [31, 30]), polity: "rif" },
      { ...figure("Q12", 1000, 1050, [12, 5]), famous: "voyage" },
    ],
    [...territories, territory("present", 2000, 2026, west)],
    2026,
  );

  it("dynastie au milieu de la vie, sinon à la mort, sinon à 20 ans", () => {
    expect(links.get("Q1")).toEqual({ slug: "milieu", from: 1304, to: 1369 });
    expect(links.get("Q2")).toEqual({ slug: "mort", from: 1320, to: 1370 });
    expect(links.get("Q3")).toEqual({ slug: "jeunesse", from: 1130, to: 1250 });
  });

  it("ignore les formes prolongées, les personnages sans dates ni lieu", () => {
    expect(links.has("Q4")).toBe(false);
    expect(links.has("Q5")).toBe(false);
    expect(links.has("Q6")).toBe(false);
  });

  it(`port hors de la côte simplifiée : forme à moins de ${COAST_KM} km`, () => {
    expect(links.get("Q7")?.slug).toBe("ancien");
    expect(links.has("Q8")).toBe(false);
  });

  it("dynastie imposée par figures.csv, ou aucune", () => {
    expect(links.get("Q10")).toEqual({ slug: null, from: 571, to: 632 });
    expect(links.get("Q11")).toEqual({ slug: "rif", from: 1882, to: 1963 });
  });

  it("personnage célèbre hors des territoires : affiché sans dynastie", () => {
    expect(links.get("Q12")).toEqual({ slug: null, from: 1000, to: 1050 });
  });

  it("années d'affichage bornées à la fin de l'atlas", () => {
    expect(links.get("Q9")).toEqual({ slug: "present", from: 2000, to: 2026 });
  });
});
