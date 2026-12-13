import { describe, expect, it } from "vitest";
import {
  apogee,
  bbox,
  byCentury,
  contains,
  contemporaries,
  geometryArea,
  locateQuery,
  miniMap,
  monumentsOf,
  overlap,
  ringArea,
  type Geometry,
  type Monument,
  type PolityIndex,
  type TerritoryFeature,
} from "./dynasty-page";

/** Carré [x, y] → [x + size, y + size]. */
const square = (x: number, y: number, size: number) => [
  [x, y],
  [x + size, y],
  [x + size, y + size],
  [x, y + size],
  [x, y],
];
const poly = (x: number, y: number, size: number): Geometry => ({
  type: "Polygon",
  coordinates: [square(x, y, size) as [number, number][]],
});
const feature = (slug: string, from: number, to: number, geometry: Geometry): TerritoryFeature => ({
  properties: { slug, from, to },
  geometry,
});

const FEATURES = [
  feature("a", 800, 849, poly(0, 0, 2)),
  feature("a", 850, 900, poly(0, 0, 4)),
  feature("b", 850, 870, poly(10, 10, 1)),
  feature("c", 850, 870, poly(3, 3, 2)),
  feature("c", 700, 749, poly(0, 0, 9)),
];

const pol = (start: number | null, end: number | null) => ({
  name: { fr: "x", en: "x", ar: "x" },
  start,
  end,
});

describe("aires", () => {
  it("aire d'un anneau, au signe près", () => {
    expect(Math.abs(ringArea(square(0, 0, 2) as [number, number][]))).toBe(4);
  });

  it("retire les trous et compte chaque polygone d'une forme multiple", () => {
    const holed: Geometry = {
      type: "Polygon",
      coordinates: [square(0, 0, 4), square(1, 1, 1)] as [number, number][][],
    };
    expect(geometryArea(holed)).toBeCloseTo(15, 1);
    const multi: Geometry = {
      type: "MultiPolygon",
      coordinates: [[square(0, 0, 1)], [square(5, 0, 1)], []] as [number, number][][][],
    };
    expect(geometryArea(multi)).toBeGreaterThan(1.99);
  });
});

describe("apogée et cadre", () => {
  it("retient la forme la plus vaste de la dynastie", () => {
    expect(apogee(FEATURES, "a")?.properties.from).toBe(850);
    expect(apogee(FEATURES, "z")).toBeNull();
  });

  it("rectangle englobant", () => {
    expect(bbox(poly(1, 2, 3))).toEqual([1, 2, 4, 5]);
  });
});

describe("contains", () => {
  const holed: Geometry = {
    type: "Polygon",
    coordinates: [square(0, 0, 4), square(1, 1, 1)] as [number, number][][],
  };
  it("dedans, dans un trou, dehors", () => {
    expect(contains(holed, [3, 3])).toBe(true);
    expect(contains(holed, [1.5, 1.5])).toBe(false);
    expect(contains(holed, [5, 5])).toBe(false);
  });
});

describe("miniMap", () => {
  it("dessine la dynastie et les États de la même année dans le cadre", () => {
    const map = miniMap(FEATURES, "a")!;
    expect(map).toMatchObject({ from: 850, to: 900 });
    expect(map.viewBox).toMatch(/^0 0 400 \d+$/);
    expect(map.own).toMatch(/^M\d+ \d+(L\d+ \d+)+Z$/);
    // c (850-870) touche le cadre, b est trop loin, la forme de c de 700 n'est pas de l'année.
    expect(map.others).toHaveLength(1);
  });

  it("rien sans forme", () => {
    expect(miniMap(FEATURES, "z")).toBeNull();
  });
});

describe("locateQuery", () => {
  it("année de l'apogée, zoom et centre de la forme", () => {
    expect(locateQuery(FEATURES, "a", 800)).toBe("annee=850&z=5&c=2,2");
    expect(locateQuery(FEATURES, "c", 700)).toBe("annee=700&z=4&c=4.5,4.5");
  });

  it("sans forme : l'année de début, ou rien", () => {
    expect(locateQuery(FEATURES, "z", 1000)).toBe("annee=1000");
    expect(locateQuery(FEATURES, "z", null)).toBe("");
  });

  it("zoom borné pour les très grandes et très petites formes", () => {
    expect(locateQuery([feature("w", 1, 2, poly(-100, -40, 200))], "w", 1)).toContain("z=2&");
    expect(locateQuery([feature("p", 1, 2, poly(0, 0, 0.01))], "p", 1)).toContain("z=7&");
  });
});

describe("monumentsOf", () => {
  const m = (id: string, x: number, y: number, year: number): Monument => ({
    id,
    at: [x, y],
    n: id,
    k: "mosquee",
    y: year,
  });

  it("bâtis sous la dynastie et dans sa forme de l'année, par ordre chronologique", () => {
    const list = monumentsOf(
      [
        m("tard", 1, 1, 880),
        m("tot", 1, 1, 810),
        m("hors-forme-800", 3, 3, 820),
        m("dans-forme-850", 3, 3, 860),
        m("avant", 1, 1, 700),
        m("loin", 20, 20, 860),
      ],
      FEATURES,
      "a",
    );
    expect(list.map((x) => x.id)).toEqual(["tot", "dans-forme-850", "tard"]);
  });

  it("année sans forme : la forme suivante ; dynastie sans forme : rien", () => {
    const gap = [feature("g", 800, 809, poly(0, 0, 1)), feature("g", 820, 830, poly(5, 5, 1))];
    expect(monumentsOf([m("x", 5.5, 5.5, 815)], gap, "g").map((x) => x.id)).toEqual(["x"]);
    expect(monumentsOf([m("x", 5.5, 5.5, 815)], gap, "z")).toEqual([]);
  });

  it("au plus `max`", () => {
    const many = Array.from({ length: 5 }, (_, i) => m(`m${i}`, 1, 1, 860 + i));
    expect(monumentsOf(many, FEATURES, "a", 2)).toHaveLength(2);
  });
});

describe("contemporaines", () => {
  const polities: PolityIndex = {
    a: pol(800, 900),
    b: pol(850, 870),
    c: pol(700, 830),
    d: pol(950, null),
    e: pol(null, null),
    f: pol(890, null),
  };

  it("années communes, fin inconnue comptée jusqu'à maintenant", () => {
    expect(overlap(polities.a!, polities.b!, 2000)).toBe(21);
    expect(overlap(polities.a!, polities.d!, 2000)).toBe(0);
    expect(overlap(polities.a!, polities.e!, 2000)).toBe(0);
    expect(overlap(polities.f!, polities.d!, 1000)).toBe(51);
  });

  it("plus longue période commune d'abord, sans la dynastie elle-même", () => {
    expect(contemporaries(polities, "a", 2000)).toEqual(["c", "b", "f"]);
    expect(contemporaries(polities, "a", 2000, 1)).toEqual(["c"]);
    expect(contemporaries(polities, "z", 2000)).toEqual([]);
  });

  it("à durée égale, ordre alphabétique", () => {
    expect(contemporaries({ a: pol(1, 10), c: pol(1, 10), b: pol(1, 10) }, "a", 2000)).toEqual([
      "b",
      "c",
    ]);
  });
});

describe("byCentury", () => {
  it("groupe par siècle de début, dans l'ordre, sans les dates inconnues", () => {
    expect(
      byCentury({
        x: pol(1099, 1200),
        y: pol(610, 700),
        z: pol(1100, null),
        w: pol(1001, 1100),
        n: pol(null, null),
      }),
    ).toEqual([
      [7, ["y"]],
      [11, ["w", "x", "z"]],
    ]);
  });
});

describe("miniMap avec voisins", () => {
  it("ajoute les voisins de l'année qui entrent dans le cadre", () => {
    const context = [
      { properties: { from: 850, to: 899 }, geometry: poly(4, 0, 1) },
      { properties: { from: 700, to: 799 }, geometry: poly(4, 0, 1) },
    ];
    expect(miniMap(FEATURES, "a", context)!.others).toHaveLength(2);
  });
});
