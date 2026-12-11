import { describe, expect, it } from "vitest";
import {
  buildTerritories,
  cleanName,
  parseRelation,
  splitByPeriods,
  type ClioFeature,
  type Territory,
} from "./cliopatria";
import { slugByWikidata } from "./mapping";
import { simplifyTerritories } from "./simplify";

const square = (x: number, y: number, size = 1) => ({
  type: "Polygon" as const,
  coordinates: [
    [
      [x, y],
      [x + size, y],
      [x + size, y + size],
      [x, y + size],
      [x, y],
    ],
  ],
});

function feature(
  Name: string,
  Wikidata: string,
  FromYear: number,
  ToYear: number,
  Type: "POLITY" | "RELATION" = "POLITY",
  geometry: ClioFeature["geometry"] = square(0, 0),
): ClioFeature {
  return {
    type: "Feature",
    properties: { Name, Wikidata, FromYear, ToYear, Type, Components: "" },
    geometry,
  };
}

describe("parseRelation", () => {
  it("reconnaît les quatre motifs de Cliopatria", () => {
    expect(parseRelation("(Ayyubid Sultanate nominally subject to Abbasid Caliphate)")).toEqual({
      kind: "nominal",
      subject: "Ayyubid Sultanate",
      object: "Abbasid Caliphate",
    });
    expect(parseRelation("(Qara Qoyunlu subject to Timurid Empire)")?.kind).toBe("vassal");
    expect(parseRelation("(Alliance between Golden Horde and Timurid Empire)")).toEqual({
      kind: "alliance",
      subject: "Golden Horde",
      object: "Timurid Empire",
    });
    expect(parseRelation("(Personal union of A with B)")?.kind).toBe("union");
    expect(parseRelation("(Something else)")).toBeNull();
  });

  it("retire les parenthèses des noms", () => {
    expect(cleanName("(Delhi Sultanate)")).toBe("Delhi Sultanate");
    expect(cleanName("Mali Empire")).toBe("Mali Empire");
  });
});

describe("splitByPeriods", () => {
  const nominal = {
    control: "nominal" as const,
    overlord: "abbassides",
    overlordName: "Abbasid Caliphate",
  };

  it("sans période : une seule tranche directe", () => {
    expect(splitByPeriods(1100, 1110, [])).toEqual([
      { from: 1100, to: 1110, control: "direct", overlord: null, overlordName: null },
    ]);
  });

  it("découpe avant, pendant et après une période", () => {
    expect(splitByPeriods(1200, 1260, [{ from: 1210, to: 1249, ...nominal }])).toEqual([
      { from: 1200, to: 1209, control: "direct", overlord: null, overlordName: null },
      { from: 1210, to: 1249, ...nominal },
      { from: 1250, to: 1260, control: "direct", overlord: null, overlordName: null },
    ]);
  });

  it("borne une période qui déborde et ignore celles hors intervalle", () => {
    expect(
      splitByPeriods(1215, 1220, [
        { from: 1100, to: 1150, ...nominal },
        { from: 1210, to: 1249, ...nominal },
        { from: 1210, to: 1216, ...nominal },
      ]),
    ).toEqual([{ from: 1215, to: 1220, ...nominal }]);
  });
});

describe("buildTerritories", () => {
  const slugs = new Map([
    ["Q180114", "ayyoubides"],
    ["Q12536", "abbassides"],
    ["Q229411", "sultanat-de-delhi"],
  ]);

  it("garde les formes suivies, applique les suzerainetés et la période de l'atlas", () => {
    const features = [
      feature("Ayyubid Sultanate", "Q180114", 1200, 1220),
      feature("Abbasid Caliphate", "Q12536", 1200, 1220, "POLITY", square(5, 5)),
      feature("(Delhi Sultanate)", "Q229411", 1210, 1215),
      feature("Byzantine Empire", "Q12544", 1200, 1220),
      feature("Old Abbasid", "Q12536", 500, 600),
      feature("No shape", "Q12536", 1300, 1310, "POLITY", null),
      feature(
        "(Ayyubid Sultanate nominally subject to Abbasid Caliphate)",
        "Q180114",
        1210,
        1249,
        "RELATION",
      ),
      feature(
        "(Delhi Sultanate nominally subject to Abbasid Caliphate)",
        "Q229411",
        1210,
        1259,
        "RELATION",
      ),
      feature("(Golden Horde nominally subject to Yuan Dynasty)", "Q79965", 1294, 1304, "RELATION"),
      feature("(Ayyubid Sultanate subject to Yuan Dynasty)", "Q180114", 1300, 1301, "RELATION"),
      feature(
        "(Alliance between Ayyubid Sultanate and Abbasid Caliphate)",
        "Q180114",
        1200,
        1220,
        "RELATION",
      ),
      feature("(Mystery relation)", "Q1", 1200, 1220, "RELATION"),
    ];
    const { territories, ignoredRelations } = buildTerritories(features, slugs, 610);
    expect(
      territories.map((t) => [
        t.properties.slug,
        t.properties.from,
        t.properties.to,
        t.properties.control,
      ]),
    ).toEqual([
      ["abbassides", 1200, 1220, "direct"],
      ["ayyoubides", 1200, 1209, "direct"],
      ["ayyoubides", 1210, 1220, "nominal"],
      ["sultanat-de-delhi", 1210, 1215, "nominal"],
    ]);
    expect(territories[2]?.properties).toMatchObject({
      overlord: "abbassides",
      ref: "Ayyubid Sultanate",
    });
    expect(territories[3]?.properties.overlord).toBe("abbassides");
    expect(ignoredRelations).toEqual(["(Mystery relation)"]);
  });

  it("suzerain hors liste : contrôle gardé, slug nul, nom conservé", () => {
    const { territories } = buildTerritories(
      [
        feature("Ayyubid Sultanate", "Q180114", 1300, 1301),
        feature("(Ayyubid Sultanate subject to Yuan Dynasty)", "Q180114", 1300, 1301, "RELATION"),
      ],
      slugs,
      610,
    );
    expect(territories[0]?.properties).toMatchObject({
      control: "vassal",
      overlord: null,
      overlordName: "Yuan Dynasty",
    });
  });
});

describe("slugByWikidata", () => {
  const polities = [
    { wikidataId: "Q3708094", slug: "seldjoukides", subtype: "", spheres: ["muslim" as const] },
  ];

  it("ajoute les rattachements de geo-mapping.csv", () => {
    const map = slugByWikidata(polities, "wikidata_id,slug,note\nQ3708255,seldjoukides,dynastie\n");
    expect(map.get("Q3708255")).toBe("seldjoukides");
    expect(map.get("Q3708094")).toBe("seldjoukides");
  });

  it("le slug « - » retire la forme d'une entrée de la liste", () => {
    const map = slugByWikidata(polities, "wikidata_id,slug,note\nQ3708094,-,retirée\n");
    expect(map.has("Q3708094")).toBe(false);
  });

  it("rejette identifiant invalide, slug inconnu et doublon", () => {
    expect(() => slugByWikidata(polities, "wikidata_id,slug,note\nX,seldjoukides,\n")).toThrow(
      "identifiant",
    );
    expect(() => slugByWikidata(polities, "wikidata_id,slug,note\nQ1,inconnu,\n")).toThrow(
      "absent",
    );
    expect(() =>
      slugByWikidata(polities, "wikidata_id,slug,note\nQ3708094,seldjoukides,\n"),
    ).toThrow("déjà");
  });
});

describe("simplifyTerritories", () => {
  const territory = (slug: string, geometry: Territory["geometry"]): Territory => ({
    type: "Feature",
    properties: {
      slug,
      from: 1,
      to: 2,
      control: "direct",
      overlord: null,
      overlordName: null,
      ref: slug,
    },
    geometry,
  });

  it("rend une liste vide sans appeler mapshaper", async () => {
    expect(await simplifyTerritories([], { intervalMeters: 500, precision: 0.0001 })).toEqual([]);
  });

  it("simplifie en gardant les propriétés, les petites formes et la frontière commune", async () => {
    // Deux voisins dont la frontière commune (x = 1) porte un point intermédiaire presque aligné.
    const west = territory("ouest", {
      type: "Polygon",
      coordinates: [
        [
          [0, 0],
          [1, 0],
          [1.000001, 0.5],
          [1, 1],
          [0, 1],
          [0, 0],
        ],
      ],
    });
    const east = territory("est", {
      type: "Polygon",
      coordinates: [
        [
          [1, 0],
          [2, 0],
          [2, 1],
          [1, 1],
          [1.000001, 0.5],
          [1, 0],
        ],
      ],
    });
    const islet = territory("ilot", square(10, 10, 0.001));
    const out = await simplifyTerritories([west, east, islet], {
      intervalMeters: 500,
      precision: 0.0001,
    });
    expect(out.map((t) => t.properties.slug)).toEqual(["ouest", "est", "ilot"]);
    expect(out[0]?.properties).toEqual(west.properties);
    const ring = (t: Territory | undefined) => (t?.geometry.coordinates[0] ?? []) as number[][];
    // Points de la frontière x = 1 (ensemble : le point de fermeture d'un anneau compte une fois).
    const border = (t: Territory | undefined) =>
      [
        ...new Set(
          ring(t)
            .filter(([x]) => x === 1)
            .map(([, y]) => y),
        ),
      ].sort();
    expect(border(out[0])).toEqual(border(out[1]));
    expect(ring(out[0]).some(([x]) => x === 1.000001)).toBe(false);
    expect(ring(out[2]).length).toBeGreaterThanOrEqual(4);
  });
});
