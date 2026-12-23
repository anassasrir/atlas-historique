import { describe, expect, it } from "vitest";
import { THEMES } from "@/theme/themes";
import {
  BORDER_LAYERS,
  POLITY_PALETTE,
  colorPoints,
  centuryOf,
  highlightFilter,
  mapStyle,
  neighbourHighlightFilter,
  occupiedFilter,
  pointsFilter,
  subordinateFilter,
  visiblePoints,
  visiblePolities,
  yearFilter,
  zoneLineOpacity,
  hiddenSeats,
  withSeats,
  zoneAnchors,
  RELIEF_MAX_ZOOM,
  LAYER_HOVER,
  LAYER_IDS,
  LAYER_SOURCES,
  layerFilters,
} from "./map-style";

const feature = (slug: string, from: number, to: number) => ({
  properties: { slug, from, to, control: "direct", overlord: null, color: 0 },
});

describe("POLITY_PALETTE", () => {
  it("atlas régional : le reste du monde est recouvert, au-dessus de tous les calques", () => {
    const style = mapStyle(THEMES.americas, "/atlas/land.json", 1500, {
      extent: [-170, -58, -28, 76],
    });
    expect(style.sources.outside).toBeDefined();
    expect(style.layers.slice(-2).map((l) => l.id)).toEqual(["outside", "outside-edge"]);
  });

  it("douze couleurs distinctes", () => {
    expect(new Set(POLITY_PALETTE).size).toBe(12);
  });
});

describe("yearFilter", () => {
  it("garde les formes dont l'intervalle contient l'année", () => {
    expect(yearFilter(1099)).toEqual([
      "all",
      ["<=", ["get", "from"], 1099],
      [">=", ["get", "to"], 1099],
    ]);
  });
});

describe("highlightFilter", () => {
  it("limite à la dynastie survolée, aucune sinon", () => {
    expect(highlightFilter(1099, "almoravides")).toEqual([
      "all",
      yearFilter(1099),
      ["==", ["get", "slug"], "almoravides"],
    ]);
    expect(highlightFilter(1099, null)[2]).toEqual(["==", ["get", "slug"], ""]);
  });
});

describe("centuryOf", () => {
  it("donne l'année de début du siècle", () => {
    expect(centuryOf(610)).toBe(600);
    expect(centuryOf(1099)).toBe(1000);
    expect(centuryOf(1100)).toBe(1100);
  });
});

describe("neighbourHighlightFilter", () => {
  it("repère le voisin par son nom anglais", () => {
    expect(neighbourHighlightFilter(756, "Byzantine Empire")[2]).toEqual([
      "==",
      ["get", "en"],
      "Byzantine Empire",
    ]);
    expect(neighbourHighlightFilter(756, null)[2]).toEqual(["==", ["get", "en"], ""]);
  });
});

describe("visiblePolities", () => {
  it("liste chaque dynastie une fois, bornes comprises", () => {
    const features = [
      feature("a", 1000, 1099),
      feature("b", 1100, 1200),
      feature("a", 1099, 1150),
      feature("c", 1099, 1099),
    ];
    expect(visiblePolities(features, 1099)).toEqual(["a", "c"]);
    expect(visiblePolities(features, 1100)).toEqual(["b", "a"]);
    expect(visiblePolities(features, 900)).toEqual([]);
  });

  it("ignore les formes prolongées après la fin de la dynastie", () => {
    const beyond = {
      properties: { ...feature("fatimides", 1172, 1176).properties, beyondEnd: 1171 },
    };
    expect(visiblePolities([feature("ayyoubides", 1171, 1250), beyond], 1174)).toEqual([
      "ayyoubides",
    ]);
  });
});

describe("subordinateFilter", () => {
  it("territoires vassaux ou sous suzeraineté nominale de l'année", () => {
    expect(subordinateFilter(1100)).toEqual([
      "all",
      yearFilter(1100),
      ["in", ["get", "control"], ["literal", ["vassal", "nominal"]]],
    ]);
  });
});

describe("occupiedFilter", () => {
  it("territoires occupés de l'année", () => {
    expect(occupiedFilter(1990)).toEqual([
      "all",
      yearFilter(1990),
      ["==", ["get", "control"], "occupe"],
    ]);
  });
});

describe("visiblePoints", () => {
  it("garde les repères de l'année, bornes comprises", () => {
    const point = (slug: string, from: number, to: number) => ({ properties: { slug, from, to } });
    const features = [point("aures", 610, 703), point("midrarides", 757, 977)];
    expect(visiblePoints(features, 703).map((p) => p.slug)).toEqual(["aures"]);
    expect(visiblePoints(features, 757).map((p) => p.slug)).toEqual(["midrarides"]);
    expect(visiblePoints(features, 1000)).toEqual([]);
  });
});

describe("repères à zone reconstituée", () => {
  it("cache les sièges situés dans une zone de leur dynastie, pas les autres", () => {
    const zones = [
      {
        properties: { slug: "samis", from: 500, to: 1500 },
        geometry: {
          type: "Polygon" as const,
          coordinates: [
            [
              [0, 0],
              [10, 0],
              [10, 10],
              [0, 10],
              [0, 0],
            ],
          ],
        },
      },
    ];
    const seat = (slug: string, k: number, at: number[]) => ({
      properties: { slug, from: 600, to: 900, k },
      geometry: { coordinates: at },
    });
    const points = [seat("samis", 0, [5, 5]), seat("samis", 1, [20, 5]), seat("guge", 2, [5, 5])];
    expect(hiddenSeats(points, zones, 700)).toEqual([0]);
    // Siège aussi dans la zone d'un autre : le rond reste.
    const other = { ...zones[0]!, properties: { slug: "kvenes", from: 500, to: 1500 } };
    expect(hiddenSeats(points, [...zones, other], 700)).toEqual([]);
    expect(hiddenSeats(points, zones, 1000)).toEqual([]);
    expect(hiddenSeats(points, [], 700)).toEqual([]);
  });

  it("écrit le nom au centre de la plus grande zone de l'année", () => {
    const square = (x: number, size: number) => [
      [
        [x, 0],
        [x + size, 0],
        [x + size, size],
        [x, size],
        [x, 0],
      ],
    ];
    const zones = [
      {
        properties: { slug: "aures", from: 610, to: 681 },
        geometry: { type: "Polygon" as const, coordinates: square(0, 2) },
      },
      {
        properties: { slug: "aures", from: 682, to: 691 },
        geometry: { type: "MultiPolygon" as const, coordinates: [square(10, 1), square(20, 4)] },
      },
    ];
    expect(zoneAnchors(zones, 650).get("aures")).toEqual([1, 1]);
    expect(zoneAnchors(zones, 690).get("aures")).toEqual([22, 2]);
    expect(zoneAnchors(zones, 700).size).toBe(0);
  });

  it("donne à l'infobulle d'une zone les sièges et la source de ses repères", () => {
    const base = {
      atlas: true,
      fr: "Maghraouas",
      en: "Maghrawa",
      ar: "مغراوة",
      from: 987,
      to: 1069,
    };
    const zone = { ...base, slug: "maghraouas", approx: true } as never;
    const seat = (pfr: string, src?: string) =>
      ({ ...base, slug: "maghraouas", pfr, pen: pfr, par: pfr, src }) as never;
    const other = { ...base, slug: "banou-ifren", pfr: "Salé" } as never;
    const props = withSeats(zone, [
      seat("Fès", "Encyclopédie berbère"),
      seat("Sijilmassa"),
      seat("Fès"),
      other,
    ]);
    expect(props.pfr).toBe("Fès / Sijilmassa");
    expect(props.src).toBe("Encyclopédie berbère");
    expect(props.approx).toBe(true);
    expect(withSeats(zone, [other])).toBe(zone);
  });

  it("n'écrit le rond que pour les repères sans zone", () => {
    expect(pointsFilter(750, [3])).toEqual([
      "all",
      yearFilter(750),
      ["!", ["in", ["get", "k"], ["literal", [3]]]],
    ]);
  });

  it("efface le contour des zones grises au loin sur téléphone seulement", () => {
    expect(zoneLineOpacity(false)).toEqual(["case", ["get", "atlas"], 1, 0.6]);
    const compact = zoneLineOpacity(true);
    expect(compact.slice(0, 3)).toEqual(["interpolate", ["linear"], ["zoom"]]);
    expect(compact[4]).toEqual(["case", ["get", "atlas"], 1, 0]);
  });

  it("zones grises presque transparentes mais touchables, ronds sans zone filtrés", () => {
    const style = mapStyle(THEMES.muslim, "/land.json", 750);
    const layer = (id: string) =>
      style.layers.find((l) => l.id === id) as { paint?: object; filter?: unknown };
    expect(layer("zones-fill").paint).toMatchObject({
      "fill-opacity": ["case", ["get", "atlas"], 0.28, 0.04],
    });
    expect(layer("points").filter).toEqual(pointsFilter(750, []));
  });
});

describe("calques (3.4)", () => {
  it("sources vides au départ, filtrées par année, icônes au-dessus des territoires", () => {
    const style = mapStyle(THEMES.muslim, "/atlas/land.json", 1099);
    for (const id of LAYER_SOURCES)
      expect(style.sources[id]).toEqual({
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
      });
    const byId = new Map(style.layers.map((l) => [l.id, l]));
    for (const [id, filter] of Object.entries(layerFilters(1099)))
      expect(byId.get(id)).toMatchObject({ filter });
    expect(byId.get("battles")).toMatchObject({
      type: "symbol",
      source: "battles",
      layout: {
        "icon-image": ["match", ["get", "k"], "s", "icon-siege", "icon-battle"],
        "icon-allow-overlap": true,
      },
    });
    expect(byId.get("naval")).toMatchObject({ layout: { "icon-image": "icon-naval" } });
    expect(byId.get("monuments")).toMatchObject({ layout: { "icon-image": "icon-monument" } });
    expect(byId.get("cities")).toMatchObject({
      type: "symbol",
      layout: { "icon-image": "icon-city" },
    });
    expect(byId.get("routes")).toMatchObject({ paint: { "line-color": THEMES.muslim.accent } });
  });

  it("chaque bouton de calque pilote des couches qui existent", () => {
    const ids = new Set(mapStyle(THEMES.muslim, "/atlas/land.json", 1099).layers.map((l) => l.id));
    for (const layers of Object.values(LAYER_IDS))
      for (const id of layers) expect(ids).toContain(id);
    for (const id of LAYER_HOVER) expect(ids).toContain(id);
  });
});

describe("mapStyle", () => {
  it("assemble mer, terres et territoires filtrés par année", () => {
    const style = mapStyle(THEMES.muslim, "/atlas/land.json", 1099);
    expect(style.layers.map((l) => l.id)).toEqual([
      "sea",
      "land",
      "neighbours-fill",
      "neighbours-line",
      "neighbours-highlight",
      "territories-fill",
      "territories-hatch",
      "territories-line",
      "zones-fill",
      "zones-line",
      "territories-occupied",
      "contested-hatch",
      "contested-line",
      "territories-highlight",
      "routes-casing",
      "routes",
      "figures",
      "cities",
      "monuments",
      "naval",
      "battles",
      // Repères nommés au-dessus des calques : un État sans forme passe avant un monument.
      "points",
    ]);
    expect(style.sources.land).toMatchObject({ data: "/atlas/land.json" });
    const fill = style.layers.find((l) => l.id === "territories-fill");
    expect(fill && "filter" in fill ? fill.filter : null).toEqual(yearFilter(1099));
    expect(style.layers[0]).toMatchObject({ paint: { "background-color": THEMES.muslim.sea } });
    expect(style.sources.borders).toBeUndefined();
    expect(style.sources.relief).toBeUndefined();
  });

  it("relief ombré sur les couleurs des terres et des dynasties, sous leurs contours", () => {
    const style = mapStyle(THEMES.muslim, "/atlas/land.json", 1099, {
      relief: "/atlas/relief/{z}/{x}/{y}.webp",
    });
    const ids = style.layers.map((l) => l.id);
    expect(ids.indexOf("relief")).toBe(ids.indexOf("territories-hatch") + 1);
    expect(ids.indexOf("relief")).toBe(ids.indexOf("territories-line") - 1);
    expect(style.sources.relief).toMatchObject({
      type: "raster",
      tiles: ["/atlas/relief/{z}/{x}/{y}.webp"],
      maxzoom: RELIEF_MAX_ZOOM,
    });
  });

  it("frontières actuelles par-dessus les dynasties, contestées en pointillés", () => {
    const style = mapStyle(THEMES.muslim, "/atlas/land.json", 1099, {
      borders: "/atlas/borders.json",
    });
    const ids = style.layers.map((l) => l.id);
    expect(
      ids.slice(ids.indexOf("contested-line") + 1, ids.indexOf("territories-highlight")),
    ).toEqual([...BORDER_LAYERS]);
    // Zones contestées (décision 0005) : hachures et tirets, sous les frontières actuelles.
    expect(style.layers.find((l) => l.id === "contested-hatch")).toMatchObject({
      source: "contested",
      paint: { "fill-pattern": "hatch-contested" },
    });
    expect(style.sources.borders).toMatchObject({ data: "/atlas/borders.json" });
    const disputed = style.layers.find((l) => l.id === "borders-disputed");
    expect(disputed).toMatchObject({ filter: ["has", "d"], paint: { "line-dasharray": [3, 3] } });
  });
});

describe("colorPoints", () => {
  const points = {
    type: "FeatureCollection" as const,
    features: [{ properties: { slug: "aures" } }, { properties: { slug: "sans-zone" } }],
  };

  it("donne au repère la couleur de la zone du même État", () => {
    const out = colorPoints(points, [{ properties: { slug: "aures", color: 5 } }]);
    expect(out.features[0]!.properties.color).toBe(5);
  });

  it("sans zone : une couleur stable de la palette", () => {
    const a = colorPoints(points, []).features[1]!.properties.color;
    const b = colorPoints(points, []).features[1]!.properties.color;
    expect(a).toBe(b);
    expect(a).toBeGreaterThanOrEqual(0);
    expect(a).toBeLessThan(POLITY_PALETTE.length);
  });
});
