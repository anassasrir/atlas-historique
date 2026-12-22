import { existsSync, readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import type { LayersData } from "../../../src/lib/map-layers";
import { POLITY_PALETTE } from "../../../src/lib/map-style";
import {
  assignColors,
  emblemThumb,
  labelPoint,
  mapBorders,
  mapLand,
  mapNeighbours,
  mapPoints,
  mapZones,
  mapPolities,
  mapTerritories,
  roundGeometry,
  shortCredit,
} from "./export";

const square = (x: number, y: number, size = 1) => [
  [x, y],
  [x + size, y],
  [x + size, y + size],
  [x, y + size],
  [x, y],
];

describe("roundGeometry", () => {
  it("arrondit et fusionne les sommets confondus", () => {
    const ring = [
      [0.00011, 0],
      [0.00012, 0],
      [1, 0],
      [1, 1],
      [0, 1],
      [0.00011, 0],
    ];
    expect(roundGeometry({ type: "Polygon", coordinates: [ring] })).toEqual({
      type: "Polygon",
      coordinates: [
        [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 1],
          [0, 0],
        ],
      ],
    });
  });

  it("retire les anneaux et polygones dégénérés", () => {
    const tiny = square(10, 10, 0.0001);
    expect(roundGeometry({ type: "Polygon", coordinates: [tiny] })).toBeNull();
    expect(roundGeometry({ type: "MultiPolygon", coordinates: [[tiny]] })).toBeNull();
    expect(roundGeometry({ type: "MultiPolygon", coordinates: [[tiny], [square(0, 0)]] })).toEqual({
      type: "MultiPolygon",
      coordinates: [[square(0, 0)]],
    });
  });
});

describe("labelPoint", () => {
  it("pôle du plus grand polygone, cercle inscrit en degrés", () => {
    expect(
      labelPoint({
        type: "MultiPolygon",
        coordinates: [[square(10, 10, 1)], [square(0, 0, 4)]],
      }),
    ).toEqual({ lx: 2, ly: 2, lr: 2 });
    // Anneau dégénéré : pas de cercle, rayon nul.
    expect(
      labelPoint({
        type: "Polygon",
        coordinates: [
          [
            [0, 0],
            [1, 0],
            [0, 0],
          ],
        ],
      }).lr,
    ).toBe(0);
  });
});

describe("mapTerritories", () => {
  it("garde les propriétés utiles, ajoute couleur et identifiant", () => {
    const geometry = { type: "Polygon" as const, coordinates: [square(0, 0)] };
    const built = { slug: "almoravides", from: 1040, to: 1147, control: "direct", overlord: null };
    const result = mapTerritories([
      { type: "Feature", properties: { ...built, ref: "x" } as typeof built, geometry },
      {
        type: "Feature",
        properties: built,
        geometry: { type: "Polygon", coordinates: [square(5, 5, 0.0001)] },
      },
      { type: "Feature", properties: { ...built, from: 1148, to: 1150, note: "x" }, geometry },
      {
        type: "Feature",
        properties: { ...built, from: 1151, to: 1155, beyondEnd: 1147 },
        geometry,
      },
      {
        type: "Feature",
        properties: { ...built, from: 1156, to: 1160, dependency: "protectorat.france" },
        geometry,
      },
    ]);
    expect(result.features).toHaveLength(4);
    expect(result.features.map((f) => f.id)).toEqual([0, 1, 2, 3]);
    // Nom écrit au centre du carré d'un degré, cercle inscrit d'un demi-degré.
    expect(result.features[0]?.properties).toEqual({
      ...built,
      color: 0,
      lx: 0.5,
      ly: 0.5,
      lr: 0.5,
    });
    expect(result.features[1]?.properties.note).toBe("x");
    expect(result.features[1]?.properties).not.toHaveProperty("beyondEnd");
    expect(result.features[2]?.properties.beyondEnd).toBe(1147);
    expect(result.features[2]?.properties).not.toHaveProperty("dependency");
    expect(result.features[3]?.properties.dependency).toBe("protectorat.france");
  });
});

describe("mapTerritories : précision", () => {
  it("coordonnées arrondies au nombre de décimales demandé", () => {
    const ring = [
      [0.123456, 0.123456],
      [1.987654, 0.123456],
      [1.987654, 1.987654],
      [0.123456, 0.123456],
    ];
    const built = { slug: "x", from: 1, to: 2, control: "direct", overlord: null };
    const geometry = { type: "Polygon" as const, coordinates: [ring] };
    const [three] = mapTerritories([{ type: "Feature", properties: built, geometry }]).features;
    const [two] = mapTerritories([{ type: "Feature", properties: built, geometry }], 2).features;
    expect((three?.geometry as typeof geometry).coordinates[0]![0]).toEqual([0.123, 0.123]);
    expect((two?.geometry as typeof geometry).coordinates[0]![0]).toEqual([0.12, 0.12]);
  });
});

describe("assignColors", () => {
  const at = (slug: string, from: number, to: number, x: number) => ({
    type: "Feature" as const,
    properties: { slug, from, to, control: "direct", overlord: null },
    geometry: { type: "Polygon" as const, coordinates: [square(x, 0, 2)] },
  });

  it("donne des couleurs différentes à des voisines contemporaines", () => {
    const colors = assignColors([
      at("a", 1000, 1100, 0),
      at("b", 1050, 1200, 3),
      at("a", 1100, 1150, 1),
    ]);
    expect(colors.get("a")).toBe(0);
    expect(colors.get("b")).toBe(1);
  });

  it("réemploie une couleur loin dans l'espace ou dans le temps", () => {
    const colors = assignColors([
      at("a", 1000, 1100, 0),
      at("far", 1000, 1100, 50),
      at("later", 1200, 1300, 0),
    ]);
    expect(colors.get("far")).toBe(0);
    expect(colors.get("later")).toBe(0);
  });

  it("au-delà de la palette, prend la couleur la moins employée", () => {
    const crowd = POLITY_PALETTE.map((_, i) => at(`p${String(i).padStart(2, "0")}`, 1000, 1100, 0));
    const colors = assignColors([...crowd, at("z", 1000, 1100, 0), at("zz", 1000, 1100, 0)]);
    expect(colors.get("z")).toBe(0);
    expect(colors.get("zz")).toBe(1);
  });
});

describe("mapBorders", () => {
  it("frontières arrondies, en pointillés sauf les frontières internationales", () => {
    const borders = mapBorders([
      {
        properties: { FEATURECLA: "International boundary (verify)" },
        geometry: {
          type: "LineString",
          coordinates: [
            [0.00001, 0],
            [1, 1],
          ],
        },
      },
      {
        properties: { FEATURECLA: "Line of control (please verify)" },
        geometry: {
          type: "MultiLineString",
          coordinates: [
            [
              [0, 0],
              [1, 1],
            ],
            [
              [2, 2],
              [3, 3],
            ],
          ],
        },
      },
      {
        properties: null,
        geometry: {
          type: "LineString",
          coordinates: [
            [5, 5],
            [6, 6],
          ],
        },
      },
      // Ligne réduite à un point après arrondi, géométrie absente ou d'un autre type : ignorées.
      {
        properties: {},
        geometry: {
          type: "LineString",
          coordinates: [
            [0, 0],
            [0.0001, 0],
          ],
        },
      },
      { properties: {}, geometry: null },
      { properties: {}, geometry: { type: "Point", coordinates: [0, 0] } },
    ]);
    expect(borders.features).toEqual([
      {
        type: "Feature",
        properties: {},
        geometry: {
          type: "LineString",
          coordinates: [
            [0, 0],
            [1, 1],
          ],
        },
      },
      {
        type: "Feature",
        properties: { d: 1 },
        geometry: {
          type: "MultiLineString",
          coordinates: [
            [
              [0, 0],
              [1, 1],
            ],
            [
              [2, 2],
              [3, 3],
            ],
          ],
        },
      },
      {
        type: "Feature",
        properties: { d: 1 },
        geometry: {
          type: "LineString",
          coordinates: [
            [5, 5],
            [6, 6],
          ],
        },
      },
    ]);
  });
});

describe("mapLand", () => {
  it("retire les propriétés", () => {
    const land = mapLand([
      {
        type: "Feature",
        properties: { scalerank: 1 },
        geometry: { type: "Polygon", coordinates: [square(0, 0)] },
      },
      {
        type: "Feature",
        properties: {},
        geometry: { type: "Polygon", coordinates: [square(0, 0, 0.0001)] },
      },
    ]);
    expect(land.features).toEqual([
      {
        type: "Feature",
        properties: {},
        geometry: { type: "Polygon", coordinates: [square(0, 0)] },
      },
    ]);
  });
});

describe("mapNeighbours", () => {
  it("arrondit au centième et retire le nom Cliopatria", () => {
    const props = {
      name: "(Byzantine Empire)",
      fr: "Empire byzantin",
      en: "Byzantine Empire",
      ar: "الإمبراطورية البيزنطية",
      from: 700,
      to: 750,
      start: 610,
      end: 1453,
    };
    const result = mapNeighbours([
      {
        type: "Feature",
        properties: props,
        geometry: { type: "Polygon", coordinates: [square(0.004, 0)] },
      },
      {
        type: "Feature",
        properties: props,
        geometry: { type: "Polygon", coordinates: [square(0, 0, 0.001)] },
      },
    ]);
    expect(result.features).toHaveLength(1);
    const { name: _name, ...rest } = props;
    void _name;
    // Avec le point où écrire son nom (carré arrondi à [0, 1] : centre 0,5).
    expect(result.features[0]?.properties).toEqual({ ...rest, lx: 0.5, ly: 0.5, lr: 0.5 });
    expect(result.features[0]?.geometry.coordinates[0]?.[0]).toEqual([0, 0]);
  });
});

describe("mapPoints", () => {
  it("nom corrigé de la dynastie ; siège omis quand il porte le nom de l'entité", () => {
    const dila = {
      slug: "zaouia-de-dila",
      lon: -5.85,
      lat: 32.75,
      inAtlas: true,
      start: 1637,
      end: 1668,
      from: 1637,
      to: 1668,
      name: { fr: "Zaouïa Dila'iya", en: "Zawiya Dila'iya", ar: "الزاوية الدلائية" },
      place: { fr: "Zaouïa Dila'iya", en: "Zawiya Dila'iya", ar: "الزاوية الدلائية" },
    };
    const names = new Map([["zaouia-de-dila", { fr: "Zaouïa de Dila", en: "Zawiya of Dila" }]]);
    const [feature] = mapPoints([dila], [], names).features;
    expect(feature!.properties).toMatchObject({ fr: "Zaouïa de Dila", en: "Zawiya of Dila" });
    expect("pfr" in feature!.properties).toBe(false);
  });

  it("un point GeoJSON par repère, noms à plat", () => {
    expect(
      mapPoints([
        {
          slug: "midrarides",
          lon: -4.27,
          lat: 31.28,
          inAtlas: true,
          start: 757,
          end: 977,
          from: 757,
          to: 977,
          name: { fr: "Midrarides", en: "Midrarids", ar: "بنو مدرار" },
        },
      ]),
    ).toEqual({
      type: "FeatureCollection",
      features: [
        {
          type: "Feature",
          properties: {
            slug: "midrarides",
            atlas: true,
            fr: "Midrarides",
            en: "Midrarids",
            ar: "بنو مدرار",
            from: 757,
            to: 977,
            start: 757,
            end: 977,
          },
          geometry: { type: "Point", coordinates: [-4.27, 31.28] },
        },
      ],
    });
  });

  it("siège et source à plat ; source inconnue refusée", () => {
    const seat = {
      slug: "maghraouas",
      lon: -5,
      lat: 34.04,
      inAtlas: true,
      start: 987,
      end: 1069,
      from: 987,
      to: 1069,
      name: { fr: "Maghraouas", en: "Maghrawa", ar: "مغراوة" },
      place: { fr: "Fès", en: "Fez", ar: "فاس" },
      source: "eb",
    };
    const eb = {
      slug: "eb",
      kind: "encyclopedie" as const,
      author: "A. Khelifa",
      title: { fr: "« Maghraoua », Encyclopédie berbère, 30" },
      originalDate: "2010",
      edition: null,
      isbn: null,
      url: null,
      license: null,
    };
    expect(mapPoints([seat], [eb]).features[0]!.properties).toMatchObject({
      pfr: "Fès",
      pen: "Fez",
      par: "فاس",
      src: "A. Khelifa, « Maghraoua », Encyclopédie berbère, 30, 2010",
    });
    expect(() => mapPoints([seat])).toThrow("source inconnue");
  });
});

describe("emblèmes", () => {
  it("vignette à 120 px ; une image originale reste telle quelle", () => {
    expect(emblemThumb("https://u/thumb/c/cd/Black_flag.svg/960px-Black_flag.svg.png")).toBe(
      "https://u/thumb/c/cd/Black_flag.svg/120px-Black_flag.svg.png",
    );
    expect(emblemThumb("https://u/commons/6/6b/Buyid.png")).toBe(
      "https://u/commons/6/6b/Buyid.png",
    );
  });

  it("crédit raccourci et espaces normalisés", () => {
    expect(shortCredit("  PavelD ")).toBe("PavelD");
    expect(shortCredit(null)).toBe("");
    expect(shortCredit("Unknown author Unknown author")).toBe("");
    expect(shortCredit("Unknown Unknown , vectorized by Perhelion")).toBe(
      "vectorized by Perhelion",
    );
    expect(shortCredit("Unknown original designer; commissioned by X")).toBe("commissioned by X");
    const long = shortCredit("x".repeat(100));
    expect(long).toHaveLength(60);
    expect(long.endsWith("…")).toBe(true);
  });

  it("emblème autorisé rattaché par identifiant Wikidata", () => {
    const media = [
      {
        wikidataId: "Q1",
        kind: "embleme",
        url: "https://u/a/960px-A.png",
        author: "A",
        license: "CC0",
        allowed: true,
      },
      {
        wikidataId: "Q2",
        kind: "embleme",
        url: "https://u/b.png",
        author: "B",
        license: "CC0",
        allowed: false,
      },
      {
        wikidataId: "Q3",
        kind: "photo",
        url: "https://u/c.png",
        author: "C",
        license: "CC0",
        allowed: true,
      },
    ];
    const base = { name: { fr: "x" }, startYear: 1, endYear: 2 };
    const index = mapPolities(
      [
        { ...base, slug: "a", wikidataId: "Q1" },
        { ...base, slug: "b", wikidataId: "Q2" },
        { ...base, slug: "c", wikidataId: "Q3" },
      ],
      media,
    );
    expect(index.a?.emblem).toEqual({
      src: "https://u/a/120px-A.png",
      author: "A",
      license: "CC0",
    });
    expect(index.b).not.toHaveProperty("emblem");
    expect(index.c).not.toHaveProperty("emblem");
  });
});

describe("mapPolities", () => {
  it("indexe nom et dates par slug", () => {
    expect(
      mapPolities([
        { slug: "almoravides", name: { fr: "Almoravides" }, startYear: 1040, endYear: 1147 },
      ]),
    ).toEqual({ almoravides: { name: { fr: "Almoravides" }, start: 1040, end: 1147 } });
  });

  it("met la majuscule aux libellés Wikidata (« royaume de Koush »)", () => {
    const [koush] = Object.values(
      mapPolities([
        {
          slug: "royaume-de-koush",
          name: { fr: "royaume de Koush", en: "Kingdom of Kush", ar: "مملكة كوش" },
          startYear: -2180,
          endYear: 350,
        },
      ]),
    );
    expect(koush!.name).toEqual({ fr: "Royaume de Koush", en: "Kingdom of Kush", ar: "مملكة كوش" });
  });
});

// Les fichiers versionnés de public/atlas/ restent légers et cohérents.
describe.runIf(existsSync("public/atlas/musulman/territories.json"))("public/atlas", () => {
  const read = (path: string) => readFileSync(path, "utf8");

  it("chaque dynastie a un nom en français, en anglais et en arabe (recherche, infobulle)", () => {
    const polities = JSON.parse(read("public/atlas/musulman/polities.json")) as Record<
      string,
      { name: Record<string, string | undefined> }
    >;
    const missing = Object.entries(polities).flatMap(([slug, p]) =>
      ["fr", "en", "ar"].filter((l) => !p.name[l]).map((l) => `${slug} (${l})`),
    );
    expect(missing).toEqual([]);
  });

  it("territoires : moins de 450 Ko compressés, toutes les dynasties indexées", () => {
    const text = read("public/atlas/musulman/territories.json");
    expect(gzipSync(text).length).toBeLessThan(450 * 1024);
    const polities = JSON.parse(read("public/atlas/musulman/polities.json")) as Record<
      string,
      unknown
    >;
    const { features } = JSON.parse(text) as { features: { properties: { slug: string } }[] };
    expect(features.length).toBeGreaterThan(500);
    for (const { properties } of features) expect(polities).toHaveProperty(properties.slug);
  });

  it("voisins : un fichier par siècle depuis 600, chacun sous 300 Ko compressés", () => {
    const dir = "public/atlas/musulman/neighbours";
    for (let c = 600; c <= 2000; c += 100) {
      const text = read(`${dir}/${c}.json`);
      expect(gzipSync(text).length).toBeLessThan(300 * 1024);
      const { features } = JSON.parse(text) as {
        features: { properties: { from: number; to: number } }[];
      };
      for (const { properties: p } of features) expect(p.to >= c && p.from < c + 100).toBe(true);
    }
  });

  it("détails : un fichier par langue, sous 60 Ko compressés, une entrée par dynastie", () => {
    const polities = Object.keys(
      JSON.parse(read("public/atlas/musulman/polities.json")) as Record<string, unknown>,
    );
    for (const locale of ["fr", "en", "ar"]) {
      const text = read(`public/atlas/musulman/details.${locale}.json`);
      expect(gzipSync(text).length).toBeLessThan(60 * 1024);
      expect(Object.keys(JSON.parse(text) as Record<string, unknown>).sort()).toEqual(
        [...polities].sort(),
      );
    }
  });

  it("panneau : un fichier par langue, sous 150 Ko compressés, une entrée par dynastie", () => {
    const polities = Object.keys(
      JSON.parse(read("public/atlas/musulman/polities.json")) as Record<string, unknown>,
    );
    for (const locale of ["fr", "en", "ar"]) {
      const text = read(`public/atlas/musulman/panel.${locale}.json`);
      expect(gzipSync(text).length).toBeLessThan(150 * 1024);
      const panel = JSON.parse(text) as Record<string, { battles: unknown[] }>;
      expect(Object.keys(panel).sort()).toEqual([...polities].sort());
      expect(panel.almoravides?.battles.length).toBeGreaterThan(0);
    }
  });

  // 200 Ko depuis les personnages (plan 2026-12-13) : fichier chargé après la carte.
  it("calques : un fichier par langue, sous 200 Ko compressés, les calques remplis", () => {
    const polities = JSON.parse(read("public/atlas/musulman/polities.json")) as Record<
      string,
      unknown
    >;
    for (const locale of ["fr", "en", "ar"]) {
      const text = read(`public/atlas/musulman/layers.${locale}.json`);
      expect(gzipSync(text).length).toBeLessThan(200 * 1024);
      const layers = JSON.parse(text) as LayersData;
      expect(layers.figures.length).toBeGreaterThan(700);
      expect(layers.battles.length).toBeGreaterThan(1500);
      expect(layers.battles.some((b) => b.k === "n")).toBe(true);
      expect(layers.cities.length).toBeGreaterThan(100);
      expect(layers.monuments.length).toBeGreaterThan(60);
      expect(layers.routes.length).toBeGreaterThanOrEqual(8);
      // Chaque capitale renvoie à une dynastie de l'atlas.
      for (const city of layers.cities)
        for (const [slug] of city.c) expect(polities).toHaveProperty(slug);
      // Repère de la maquette 02 et du plan de vérification.
      expect(layers.battles.find((b) => b.y === 1099 && b.k === "s" && b.at[0] > 35)).toBeDefined();
    }
  });

  it("fond de carte : moins de 600 Ko compressés", () => {
    expect(gzipSync(read("public/atlas/land.json")).length).toBeLessThan(600 * 1024);
  });
});

describe("mapZones", () => {
  const sq = (x: number) => ({
    type: "Polygon" as const,
    coordinates: [
      [
        [x, 0],
        [x + 1, 0],
        [x + 1, 1],
        [x, 1],
        [x, 0],
      ],
    ],
  });
  const point = (place: string, from: number, to: number) => ({
    slug: "maghraouas",
    lon: 0,
    lat: 0,
    inAtlas: true,
    start: from,
    end: to,
    from,
    to,
    name: { fr: "Maghraouas", en: "Maghrawa", ar: "مغراوة" },
    place: { fr: place, en: place, ar: place },
    source: "eb",
  });
  const eb = {
    slug: "eb",
    kind: "encyclopedie" as const,
    author: "A. Khelifa",
    title: { fr: "Maghraoua" },
    originalDate: "2010",
    edition: null,
    isbn: null,
    url: null,
    license: null,
  };

  it("siège sans ville nommée : pas de siège affiché, mais la source reste", () => {
    const { features } = mapZones(
      [
        {
          type: "Feature",
          properties: { slug: "maghraouas", from: 1000, to: 1056 },
          geometry: sq(0),
        },
      ],
      [{ ...point("Fès", 987, 1069), place: null }],
      [eb],
      [],
    );
    expect(features[0]!.properties).toMatchObject({ src: "A. Khelifa, Maghraoua, 2010" });
    expect(features[0]!.properties).not.toHaveProperty("pfr");
  });

  it("nom, sièges actifs, source et couleur distincte de la dynastie voisine", () => {
    const territory = {
      type: "Feature" as const,
      properties: { slug: "hammadides", from: 1000, to: 1100, control: "direct", overlord: null },
      geometry: sq(1),
    };
    const { features } = mapZones(
      [
        {
          type: "Feature",
          properties: { slug: "maghraouas", from: 1000, to: 1056 },
          geometry: sq(0),
        },
        // Zone sans repère : ignorée.
        { type: "Feature", properties: { slug: "inconnu", from: 1000, to: 1001 }, geometry: sq(5) },
      ],
      [point("Fès", 987, 1069), point("Sijilmassa", 976, 1056), point("Aghmat", 1060, 1069)],
      [eb],
      [territory],
    );
    expect(features).toHaveLength(1);
    expect(features[0]!.properties).toMatchObject({
      slug: "maghraouas",
      fr: "Maghraouas",
      from: 1000,
      to: 1056,
      start: 976,
      end: 1069,
      approx: true,
      pfr: "Fès · Sijilmassa",
      src: "A. Khelifa, Maghraoua, 2010",
    });
    expect(features[0]!.properties.color).not.toBe(assignColors([territory]).get("hammadides"));
  });

  it("nom corrigé de la dynastie plutôt que le libellé Wikidata du repère", () => {
    const { features } = mapZones(
      [
        {
          type: "Feature",
          properties: { slug: "maghraouas", from: 1000, to: 1056 },
          geometry: sq(0),
        },
      ],
      [point("Fès", 987, 1069)],
      [eb],
      [],
      new Map([["maghraouas", { fr: "Maghraoua (Fès)", en: "Maghrawa (Fez)", ar: "مغراوة" }]]),
    );
    expect(features[0]!.properties).toMatchObject({ fr: "Maghraoua (Fès)", en: "Maghrawa (Fez)" });
  });

  it("État hors de l'atlas sans siège nommé ni source", () => {
    const aures = {
      ...point("x", 610, 703),
      slug: "royaume-de-l-aures",
      inAtlas: false,
      place: null,
      source: null,
    };
    const { features } = mapZones(
      [
        {
          type: "Feature",
          properties: { slug: "royaume-de-l-aures", from: 610, to: 703 },
          geometry: sq(0),
        },
      ],
      [aures],
      [],
      [],
    );
    expect(features[0]!.properties).toMatchObject({ atlas: false, approx: true });
    expect(features[0]!.properties).not.toHaveProperty("pfr");
    expect(features[0]!.properties).not.toHaveProperty("src");
  });
});
