import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Graph, GraphEntity } from "./graph";
import { addMonuments, readMonuments } from "./monuments";
import type { WbClaim, WbEntity } from "./wikidata/entities";

const header = "wikidata_id,slug,category,from,note\n";
const year = (y: number): WbClaim => ({
  rank: "normal",
  mainsnak: {
    snaktype: "value",
    property: "P571",
    datavalue: {
      type: "time",
      value: { time: `+${String(y).padStart(4, "0")}-00-00T00:00:00Z`, precision: 9 },
    },
  },
});
const coord = (lon: number, lat: number): WbClaim => ({
  rank: "normal",
  mainsnak: {
    snaktype: "value",
    property: "P625",
    datavalue: {
      type: "globecoordinate",
      value: { longitude: lon, latitude: lat, globe: "http://www.wikidata.org/entity/Q2" },
    },
  },
});

describe("readMonuments", () => {
  it("lit la liste, année facultative", () => {
    expect(
      readMonuments(
        `${header}Q172077,dome-du-rocher,sanctuaire,,\nQ12506,sainte-sophie,mosquee,1453,Église de 537\n`,
      ),
    ).toEqual([
      { wikidataId: "Q172077", slug: "dome-du-rocher", category: "sanctuaire", from: null },
      { wikidataId: "Q12506", slug: "sainte-sophie", category: "mosquee", from: 1453 },
    ]);
  });

  it("rejette identifiant, slug, catégorie, année et doublons invalides", () => {
    expect(() => readMonuments(`${header}172077,a,mosquee,,\n`)).toThrow(/identifiant/);
    expect(() => readMonuments(`${header}Q1,A B,mosquee,,\n`)).toThrow(/slug/);
    expect(() => readMonuments(`${header}Q1,a,eglise,,\n`)).toThrow(/catégorie/);
    expect(() => readMonuments(`${header}Q1,a,mosquee,vers 700,\n`)).toThrow(/année/);
    expect(() => readMonuments(`${header}Q1,a,mosquee,,\nQ1,b,mosquee,,\n`)).toThrow(/double/);
  });

  it("la liste versionnée est valide", () => {
    const list = readMonuments(readFileSync("data/curated/monuments.csv", "utf8"));
    expect(list.length).toBeGreaterThan(60);
  });
});

describe("addMonuments", () => {
  const place: GraphEntity = {
    kind: "place",
    subtype: "lieu",
    wikidataId: "Q47476",
    slug: "alhambra",
    name: { fr: "Alhambra" },
    altNames: [],
    startYear: null,
    startPrecision: "year",
    endYear: null,
    endPrecision: "year",
    location: [-3.59, 37.18],
    spheres: ["european", "muslim"],
    searchText: "alhambra",
  };
  const other: GraphEntity = { ...place, wikidataId: "Q9", slug: "dome-du-rocher" };
  const graph: Graph = { entities: [place, other], relations: [] };
  const entities = new Map<string, WbEntity>([
    [
      "Q47476",
      {
        id: "Q47476",
        labels: { fr: { value: "Alhambra" } },
        claims: { P571: [year(1239)], P625: [coord(-3.59, 37.18)] },
      },
    ],
    [
      "Q172077",
      {
        id: "Q172077",
        labels: { fr: { value: "Dôme du Rocher" }, ar: { value: "قبة الصخرة" } },
        claims: { P571: [year(691)], P625: [coord(35.235, 31.778)] },
        sitelinks: { frwiki: { title: "Dôme du Rocher" } },
      },
    ],
    ["Q12506", { id: "Q12506", claims: { P571: [year(537)], P625: [coord(28.98, 41.0)] } }],
    ["Q2", { id: "Q2", claims: { P625: [coord(1, 2)] } }],
    ["Q3", { id: "Q3", claims: { P571: [year(900)] } }],
  ]);
  const { graph: out, dropped } = addMonuments(
    graph,
    [
      { wikidataId: "Q47476", slug: "alhambra-x", category: "palais", from: null },
      { wikidataId: "Q172077", slug: "dome-du-rocher", category: "sanctuaire", from: null },
      { wikidataId: "Q12506", slug: "sainte-sophie", category: "mosquee", from: 1453 },
      { wikidataId: "Q2", slug: "sans-date", category: "palais", from: null },
      { wikidataId: "Q3", slug: "sans-position", category: "palais", from: null },
      { wikidataId: "Q4", slug: "introuvable", category: "palais", from: null },
    ],
    entities,
  );
  const byId = new Map(out.entities.map((e) => [e.wikidataId, e]));

  it("ajoute les monuments avec catégorie, date, position et liens Wikipédia", () => {
    expect(byId.get("Q172077")).toMatchObject({
      kind: "place",
      subtype: "monument",
      category: "sanctuaire",
      slug: "dome-du-rocher-monument",
      startYear: 691,
      location: [35.235, 31.778],
      spheres: ["muslim"],
      wikipedia: { fr: "Dôme du Rocher" },
    });
    expect(byId.get("Q172077")?.searchText).toContain("قبه الصخره");
  });

  it("l'année saisie l'emporte sur Wikidata", () => {
    expect(byId.get("Q12506")?.startYear).toBe(1453);
  });

  it("un lieu déjà connu devient monument et garde son slug et ses sphères", () => {
    expect(byId.get("Q47476")).toMatchObject({
      subtype: "monument",
      slug: "alhambra",
      startYear: 1239,
      spheres: ["european", "muslim"],
    });
    expect(out.entities.filter((e) => e.wikidataId === "Q47476")).toHaveLength(1);
  });

  it("écarte les monuments sans date, sans position ou introuvables", () => {
    expect(dropped).toEqual(["Q2", "Q3", "Q4"]);
  });
});
