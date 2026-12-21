import { describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import {
  buildGraph,
  capitals,
  coordinates,
  headsOfState,
  isHuman,
  qualifierYears,
  reigns,
  refs,
  type PolityRef,
} from "./graph";
import type { Cache } from "./lib/cache";
import { assignSlugs, readSlugLock, slugify } from "./lib/slug";
import {
  readRulerFamilies,
  readRulerPositions,
  readRulers,
  withSelfFamilies,
} from "./ruler-positions";
import type { WbClaim, WbEntity, WbSnak } from "./wikidata/entities";
import { qid, runSparql, sparqlUrl, values } from "./wikidata/sparql";

// --- Constructeurs de déclarations Wikidata ---------------------------------------------------
const time = (year: number): WbSnak => ({
  snaktype: "value",
  property: "P",
  datavalue: {
    type: "time",
    value: { time: `+${String(year).padStart(4, "0")}-00-00T00:00:00Z`, precision: 9 },
  },
});
const item = (
  id: string,
  qualifiers: Record<string, WbSnak[]> = {},
  rank: WbClaim["rank"] = "normal",
): WbClaim => ({
  rank,
  mainsnak: {
    snaktype: "value",
    property: "P",
    datavalue: { type: "wikibase-entityid", value: { id } },
  },
  qualifiers,
});
const dated = (id: string, start?: number, end?: number) =>
  item(id, {
    ...(start !== undefined ? { P580: [time(start)] } : {}),
    ...(end !== undefined ? { P582: [time(end)] } : {}),
  });
/** Déclaration de type élément sans cible (valeur malformée). */
const noTarget: WbClaim = {
  rank: "normal",
  mainsnak: {
    snaktype: "value",
    property: "P",
    datavalue: { type: "wikibase-entityid", value: {} },
  },
};
const timeClaim = (year: number): WbClaim => ({ rank: "normal", mainsnak: time(year) });
const coord = (lon: number, lat: number, globe = "http://www.wikidata.org/entity/Q2"): WbClaim => ({
  rank: "normal",
  mainsnak: {
    snaktype: "value",
    property: "P625",
    datavalue: { type: "globecoordinate", value: { latitude: lat, longitude: lon, globe } },
  },
});

const abbasids: PolityRef = {
  wikidataId: "Q12536",
  startYear: 750,
  endYear: 1258,
  spheres: ["muslim"],
};
const mamluks: PolityRef = {
  wikidataId: "Q282428",
  startYear: 1250,
  endYear: 1517,
  spheres: ["muslim", "african"],
};

describe("slugs", () => {
  it("slugify : accents, apostrophes, ponctuation", () => {
    expect(slugify("Bataille de Las Navas de Tolosa")).toBe("bataille-de-las-navas-de-tolosa");
    expect(slugify("Hârûn ar-Rachîd")).toBe("harun-ar-rachid");
    expect(slugify("Siège d'Acre (1291)")).toBe("siege-d-acre-1291");
    expect(slugify("القاهرة")).toBe("");
  });

  it("assignSlugs : nom français, puis anglais, puis identifiant ; doublons départagés", () => {
    const slugs = assignSlugs(
      [
        { wikidataId: "Q30", name: { fr: "Siège de Bagdad" }, year: 1258 },
        { wikidataId: "Q10", name: { fr: "Siège de Bagdad" }, year: 812 },
        { wikidataId: "Q20", name: { fr: "Siège de Bagdad" }, year: 812 },
        { wikidataId: "Q40", name: { en: "Battle of Talas" }, year: null },
        { wikidataId: "Q50", name: {}, year: null },
        { wikidataId: "Q60", name: { fr: "Talas" }, year: null },
      ],
      ["talas"],
    );
    expect(slugs.get("Q10")).toBe("siege-de-bagdad");
    expect(slugs.get("Q20")).toBe("siege-de-bagdad-812");
    expect(slugs.get("Q30")).toBe("siege-de-bagdad-1258");
    expect(slugs.get("Q40")).toBe("battle-of-talas");
    expect(slugs.get("Q50")).toBe("q50");
    expect(slugs.get("Q60")).toBe("talas-q60");
  });

  it("assignSlugs : un slug publié ne change pas quand une entité plus ancienne arrive", () => {
    const items = [
      { wikidataId: "Q5", name: { fr: "Bataille de Ctésiphon" }, year: 363 },
      { wikidataId: "Q9", name: { fr: "Bataille de Ctésiphon" }, year: 1915 },
    ];
    const slugs = assignSlugs(items, [], new Map([["Q9", "bataille-de-ctesiphon"]]));
    expect(slugs.get("Q9")).toBe("bataille-de-ctesiphon");
    expect(slugs.get("Q5")).toBe("bataille-de-ctesiphon-363");
    // Slug publié réservé même si son entité n'est plus là.
    expect(assignSlugs([items[0]!], [], new Map([["Q9", "bataille-de-ctesiphon"]])).get("Q5")).toBe(
      "bataille-de-ctesiphon-363",
    );
  });

  it("readSlugLock : slugs publiés par type, entrées invalides refusées", () => {
    const header = "kind,wikidata_id,slug\n";
    const lock = readSlugLock(
      `${header}event,Q9,bataille-de-ctesiphon\nplace,Q8810,grenade-q8810\n`,
    );
    expect(lock.get("event")?.get("Q9")).toBe("bataille-de-ctesiphon");
    expect(lock.get("place")?.get("Q8810")).toBe("grenade-q8810");
    expect(() => readSlugLock(`${header}battle,Q1,a\n`)).toThrow("type");
    expect(() => readSlugLock(`${header}event,X1,a\n`)).toThrow("identifiant");
    expect(() => readSlugLock(`${header}event,Q1,A b\n`)).toThrow("slug");
    expect(() => readSlugLock(`${header}event,Q1,a\nevent,Q2,a\n`)).toThrow("double");
  });

  it("le fichier versionné des slugs publiés est valide", () => {
    const lock = readSlugLock(readFileSync("data/curated/entity-slugs.csv", "utf8"));
    expect(lock.get("event")?.size).toBeGreaterThan(5000);
  });
});

describe("sparql", () => {
  it("URL, identifiants et bloc VALUES", () => {
    expect(sparqlUrl("SELECT 1")).toContain("format=json&query=SELECT%201");
    expect(qid("http://www.wikidata.org/entity/Q75613")).toBe("Q75613");
    expect(values("x", ["Q1", "Q2"])).toBe("VALUES ?x { wd:Q1 wd:Q2 }");
  });

  it("met la réponse en cache par requête", async () => {
    const store: Record<string, unknown> = {};
    const cache: Cache = {
      read: <T>(k: string) => store[k] as T | undefined,
      write: (k, v) => void (store[k] = v),
    };
    const response = { results: { bindings: [{ x: { type: "uri", value: "Q1" } }] } };
    const getJson = vi.fn().mockResolvedValue(response);
    expect(await runSparql("SELECT ?x", { getJson: getJson as never, cache })).toEqual(
      response.results.bindings,
    );
    await runSparql("SELECT ?x", { getJson: getJson as never, cache });
    expect(getJson).toHaveBeenCalledTimes(1);
    await runSparql("SELECT ?x", { getJson: getJson as never, cache, refresh: true });
    expect(getJson).toHaveBeenCalledTimes(2);
  });
});

describe("readRulerPositions", () => {
  const bySlug = new Map([
    ["ayyoubides", "Q180114"],
    ["mamelouks", "Q282428"],
  ]);
  const header = "position_id,slug,note\n";

  it("lit les familles régnantes", () => {
    expect(readRulerFamilies("family_id,slug,note\nQ5,mamelouks,\n", bySlug)).toEqual(
      new Map([["Q5", ["Q282428"]]]),
    );
  });

  it("chaque dynastie est sa propre famille, sans écraser ruler-families.csv", () => {
    const families = new Map([["Q5", ["Q282428"]]]);
    expect(withSelfFamilies(families, ["Q189545", "Q5"])).toEqual(
      new Map([
        ["Q5", ["Q282428"]],
        ["Q189545", ["Q189545"]],
      ]),
    );
  });

  it("regroupe les dynasties d'une fonction partagée", () => {
    const map = readRulerPositions(
      `${header}Q1,ayyoubides,\nQ1,mamelouks,\nQ2,mamelouks,\n`,
      bySlug,
    );
    expect(map.get("Q1")).toEqual(["Q180114", "Q282428"]);
    expect(map.get("Q2")).toEqual(["Q282428"]);
  });

  it("rejette identifiant, slug inconnu et doublon", () => {
    expect(() => readRulerPositions(`${header}X,ayyoubides,\n`, bySlug)).toThrow("identifiant");
    expect(() => readRulerPositions(`${header}Q1,inconnu,\n`, bySlug)).toThrow("absent");
    expect(() => readRulerPositions(`${header}Q1,mamelouks,\nQ1,mamelouks,\n`, bySlug)).toThrow(
      "déjà",
    );
    expect(() => readRulerFamilies("family_id,slug\nQ5,inconnu\n", bySlug)).toThrow(
      "ruler-families.csv ligne 2",
    );
    // Colonnes absentes.
    expect(() => readRulerPositions("slug\nmamelouks\n", bySlug)).toThrow("identifiant");
    expect(() => readRulerPositions("position_id\nQ1\n", bySlug)).toThrow("absent");
  });
});

describe("lecture des déclarations", () => {
  it("coordonnées terrestres seulement", () => {
    expect(coordinates({ id: "Q1", claims: { P625: [coord(44.4, 33.3)] } })).toEqual([44.4, 33.3]);
    expect(
      coordinates({
        id: "Q1",
        claims: { P625: [coord(1, 2, "http://www.wikidata.org/entity/Q405")] },
      }),
    ).toBeNull();
    expect(coordinates({ id: "Q1" })).toBeNull();
  });

  it("références, années des qualificatifs, chefs d'État et capitales", () => {
    const polity: WbEntity = {
      id: "Q12536",
      claims: {
        P35: [dated("Q100", 786, 809), item("Q101")],
        P36: [dated("Q1530", 762, 836), item("Q999", {}, "deprecated"), item("Q131")],
        P276: [item("Q5")],
      },
    };
    expect(refs(polity, "P276")).toEqual(["Q5"]);
    expect(qualifierYears(dated("Q1", 762))).toEqual({ start: 762, end: null });
    expect(headsOfState(polity)).toEqual([
      { person: "Q100", start: 786, end: 809 },
      { person: "Q101", start: null, end: null },
    ]);
    expect(capitals(polity)).toEqual([
      { place: "Q1530", start: 762, end: 836 },
      { place: "Q131", start: null, end: null },
    ]);
    // Cible manquante ou entité sans déclaration : ignorées.
    const empty: WbEntity = { id: "Q2", claims: { P35: [noTarget], P36: [noTarget] } };
    expect(headsOfState(empty)).toEqual([]);
    expect(capitals(empty)).toEqual([]);
    expect(capitals({ id: "Q3" })).toEqual([]);
  });

  it("règnes : fonction propre ou partagée, recoupement des années", () => {
    const person: WbEntity = {
      id: "Q7",
      claims: {
        P39: [
          dated("Qsultan", 1260, 1277),
          item("Qcaliph"),
          dated("Qcaliph", 1300),
          item("Qautre"),
          item("Qcaliph", {}, "deprecated"),
        ],
      },
    };
    const positions = new Map([
      ["Qsultan", { shared: true }],
      ["Qcaliph", { shared: false }],
    ]);
    expect(reigns(person, positions, mamluks)).toEqual([
      { start: 1260, end: 1277, position: "Qsultan" },
      { start: null, end: null, position: "Qcaliph" },
      { start: 1300, end: null, position: "Qcaliph" },
    ]);
    // Partagée et sans dates : écartée ; dates hors période : écartées.
    expect(
      reigns(
        { id: "Q8", claims: { P39: [item("Qsultan"), dated("Qcaliph", 1600, 1610)] } },
        positions,
        mamluks,
      ),
    ).toEqual([]);
    expect(reigns({ id: "Q9", claims: { P39: [noTarget] } }, positions, mamluks)).toEqual([]);
    expect(reigns({ id: "Q10" }, positions, mamluks)).toEqual([]);
    // Fonction propre sans dates : la vie de la personne doit recouper la dynastie.
    const undated = { id: "Q11", claims: { P39: [item("Qcaliph")] } };
    expect(reigns(undated, positions, mamluks, { start: 1900, end: 1950 })).toEqual([]);
    expect(reigns(undated, positions, mamluks, { start: 1260, end: null })).toHaveLength(1);
    // Dynastie sans bornes : tout règne daté la recoupe.
    expect(reigns(person, positions, { ...mamluks, startYear: null, endYear: null })).toHaveLength(
      3,
    );
  });
});

describe("buildGraph", () => {
  const entities = new Map<string, WbEntity>([
    [
      "Q100",
      {
        id: "Q100",
        labels: { fr: { value: "Hâroun ar-Rachîd" }, ar: { value: "هارون الرشيد" } },
        claims: {
          P569: [timeClaim(763)],
          P570: [timeClaim(809)],
          P39: [dated("Qcaliph", 786, 809)],
        },
      },
    ],
    [
      "Q101",
      {
        id: "Q101",
        labels: { en: { value: "Baybars" } },
        claims: { P39: [dated("Qsultan", 1260, 1277)] },
      },
    ],
    [
      "Q102",
      {
        id: "Q102",
        labels: { en: { value: "Hors période" } },
        claims: { P39: [dated("Qsultan", 1100, 1110)] },
      },
    ],
    ["Q103", { id: "Q103", labels: { en: { value: "Chef déclaré" } } }],
    [
      "Q200",
      {
        id: "Q200",
        labels: { fr: { value: "Siège de Bagdad" } },
        claims: { P585: [timeClaim(1258)], P276: [item("Q1530"), item("Q404")] },
      },
    ],
    [
      "Q201",
      {
        id: "Q201",
        labels: { fr: { value: "Bataille d'Aïn Djalout" } },
        claims: { P585: [timeClaim(1260)], P625: [coord(35.3, 32.5)] },
      },
    ],
    [
      "Q204",
      {
        id: "Q204",
        labels: { fr: { value: "Bataille des Mâts" } },
        sitelinks: { frwiki: { title: "Bataille des Mâts" } },
        claims: { P31: [item("Q1261499")], P585: [timeClaim(655)], P625: [coord(30.5, 36.2)] },
      },
    ],
    [
      "Q202",
      {
        id: "Q202",
        labels: { en: { value: "Battle of Yarmouk" } },
        claims: { P585: [timeClaim(600)] },
      },
    ],
    ["Q203", { id: "Q203", labels: { en: { value: "Sans date" } } }],
    [
      "Q1530",
      {
        id: "Q1530",
        labels: { fr: { value: "Bagdad" } },
        claims: { P625: [coord(44.4, 33.3)], P571: [timeClaim(762)] },
      },
    ],
    ["Q404", { id: "Q404", missing: "" }],
  ]);
  const input = {
    polities: [abbasids, mamluks],
    polityEntities: new Map<string, WbEntity>([
      [
        "Q12536",
        { id: "Q12536", claims: { P36: [dated("Q1530", 762)], P35: [item("Q103"), item("Q999")] } },
      ],
    ]),
    positions: new Map([
      ["Qcaliph", ["Q12536"]],
      ["Qsultan", ["Q282428", "Q180114"]],
    ]),
    families: new Map<string, string[]>(),
    holders: new Set(["Q100", "Q101", "Q102", "Q998"]),
    events: new Map([
      ["Q200", { polities: ["Q12536", "Qinconnue"], siege: true }],
      ["Q201", { polities: ["Q282428"], siege: false }],
      ["Q202", { polities: ["Q12536"], siege: false }],
      ["Q203", { polities: ["Q12536"], siege: false }],
      ["Q204", { polities: ["Q12536"], siege: false }],
    ]),
    entities,
    minYear: 610,
  };

  const { graph, dropped } = buildGraph(input);
  const byId = new Map(graph.entities.map((e) => [e.wikidataId, e]));

  it("crée souverains, événements et lieux avec slugs, dates, position et sphères", () => {
    expect(byId.get("Q100")).toMatchObject({
      kind: "figure",
      subtype: "souverain",
      slug: "haroun-ar-rachid",
      startYear: 763,
      endYear: 809,
      spheres: ["muslim"],
    });
    expect(byId.get("Q100")?.searchText).toContain("هارون الرشيد");
    expect(byId.get("Q101")).toMatchObject({
      kind: "figure",
      slug: "baybars",
      spheres: ["african", "muslim"],
    });
    expect(byId.get("Q103")).toMatchObject({ kind: "figure", slug: "chef-declare" });
    expect(byId.has("Q102")).toBe(false);
    expect(byId.get("Q200")).toMatchObject({
      kind: "event",
      subtype: "siege",
      startYear: 1258,
      location: [44.4, 33.3],
    });
    expect(byId.get("Q201")).toMatchObject({
      subtype: "bataille",
      location: [35.3, 32.5],
      spheres: ["african", "muslim"],
    });
    expect(byId.get("Q204")).toMatchObject({
      subtype: "bataille_navale",
      startYear: 655,
      wikipedia: { fr: "Bataille des Mâts" },
    });
    expect(byId.get("Q1530")).toMatchObject({
      kind: "place",
      slug: "bagdad",
      location: [44.4, 33.3],
      startYear: 762,
      spheres: ["muslim"],
    });
  });

  it("écarte les événements avant la période ou sans date, signale les entités introuvables", () => {
    expect(dropped.events).toEqual(["Q202", "Q203"]);
    expect(dropped.missing).toEqual(["Q404", "Q998", "Q999"]);
  });

  it("produit les relations datées, sans bout inconnu", () => {
    const rel = graph.relations.map(
      (r) => `${r.subject} ${r.predicate} ${r.object} ${r.startYear ?? ""}-${r.endYear ?? ""}`,
    );
    expect(rel).toEqual(
      expect.arrayContaining([
        "Q100 rules Q12536 786-809",
        "Q101 rules Q282428 1260-1277",
        "Q103 rules Q12536 -",
        "Q1530 capital_of Q12536 762-",
        "Q12536 participant Q200 1258-",
        "Q282428 participant Q201 1260-",
        "Q200 located_in Q1530 1258-",
        "Q12536 participant Q204 655-",
      ]),
    );
    expect(rel).toHaveLength(8);
    expect(graph.relations.every((r) => r.qualifier.origin === "wikidata")).toBe(true);
  });

  it("une dynastie citée comme lieu n'est pas recréée ni signalée introuvable", () => {
    const { graph: g, dropped: d } = buildGraph({
      ...input,
      holders: new Set<string>(),
      polityEntities: new Map(),
      events: new Map([["Q201", { polities: ["Q282428"], siege: false }]]),
      entities: new Map([
        [
          "Q201",
          {
            id: "Q201",
            labels: { fr: { value: "Bataille" } },
            claims: { P585: [timeClaim(1260)], P276: [item("Q12536")] },
          },
        ],
      ]),
    });
    expect(g.entities.map((e) => e.wikidataId)).toEqual(["Q201"]);
    expect(d.missing).toEqual([]);
  });

  it("ne duplique pas un règne déclaré par la fonction (P39) et sur la dynastie (P35)", () => {
    const twice = buildGraph({
      ...input,
      holders: new Set(["Q100"]),
      polityEntities: new Map([
        ["Q12536", { id: "Q12536", claims: { P35: [dated("Q100", 786)] } }],
      ]),
      events: new Map(),
    });
    expect(twice.graph.relations.filter((r) => r.predicate === "rules")).toHaveLength(1);
  });

  it("événement sans dynastie connue : gardé sans sphère, comme son lieu", () => {
    const { graph: g } = buildGraph({
      ...input,
      holders: new Set<string>(),
      polityEntities: new Map(),
      events: new Map([["Q204", { polities: ["Qinconnue"], siege: false }]]),
      entities: new Map<string, WbEntity>([
        [
          "Q204",
          {
            id: "Q204",
            labels: { en: { value: "Skirmish" } },
            claims: { P585: [timeClaim(900)], P276: [item("Q206")] },
          },
        ],
        ["Q206", { id: "Q206", labels: { en: { value: "Somewhere" } } }],
      ]),
    });
    expect(g.entities.map((e) => [e.wikidataId, e.spheres, e.location])).toEqual([
      ["Q204", [], null],
      ["Q206", [], null],
    ]);
    expect(g.relations.map((r) => r.predicate)).toEqual(["located_in"]);
  });
  it("famille régnante : titre générique, fonction partagée, vie de la personne", () => {
    const family = (id: string, fam: string, claims: WbEntity["claims"]): [string, WbEntity] => [
      id,
      { id, labels: { en: { value: id } }, claims: { P53: [item(fam)], ...claims } },
    ];
    const { graph: g } = buildGraph({
      ...input,
      polityEntities: new Map(),
      events: new Map(),
      // Qsultan est partagée entre les Mamelouks (Q282428) et les Ayyoubides (Q180114).
      polities: [mamluks, { ...mamluks, wikidataId: "Q180114", startYear: 1171, endYear: 1250 }],
      families: new Map([
        ["Qfam", ["Q282428"]],
        ["Qautre", ["Q180114"]],
      ]),
      holders: new Set(["Q1", "Q2", "Q3", "Q4", "Q5"]),
      entities: new Map([
        // Membre de la famille, titre générique non daté, vie dans la période : retenu.
        family("Q1", "Qfam", { P39: [item("Q43292")], P570: [timeClaim(1290)] }),
        // Titre générique, vie hors période : écarté.
        family("Q2", "Qfam", { P39: [item("Q43292")], P569: [timeClaim(1700)] }),
        // Fonction partagée non datée : retenue pour sa famille seulement.
        family("Q3", "Qfam", { P39: [item("Qsultan")] }),
        // Titre générique sans être de la famille : écarté.
        ["Q4", { id: "Q4", claims: { P39: [item("Q43292")] } }],
        // Autre famille régnante : la fonction partagée datée ne le rattache pas aux Mamelouks.
        family("Q5", "Qautre", { P39: [dated("Qsultan", 1240, 1260)] }),
      ]),
    });
    const rules = g.relations.map((r) => `${r.subject} ${r.object}`).sort();
    expect(rules).toEqual(["Q1 Q282428", "Q3 Q282428", "Q5 Q180114"]);
  });

  it("écarte le règne non daté quand un règne daté est connu", () => {
    const { graph: g } = buildGraph({
      ...input,
      events: new Map(),
      holders: new Set(["Q100"]),
      polityEntities: new Map([["Q12536", { id: "Q12536", claims: { P35: [item("Q100")] } }]]),
    });
    expect(g.relations.filter((r) => r.predicate === "rules")).toMatchObject([
      { subject: "Q100", startYear: 786, endYear: 809 },
    ]);
  });
  it("bataille citée avec un autre identifiant de la dynastie, dans ses dates", () => {
    const battle = (id: string, year: number): [string, WbEntity] => [
      id,
      { id, labels: { en: { value: id } }, claims: { P585: [timeClaim(year)] } },
    ];
    const { graph: g } = buildGraph({
      ...input,
      holders: new Set<string>(),
      polityEntities: new Map(),
      aliases: new Map([["Qetat", "Q282428"]]),
      events: new Map([
        ["Q301", { polities: ["Qetat"], siege: false }],
        ["Q302", { polities: ["Qetat"], siege: false }],
      ]),
      entities: new Map([battle("Q301", 1300), battle("Q302", 1600)]),
    });
    expect(g.relations.map((r) => `${r.subject} ${r.object}`)).toEqual(["Q282428 Q301"]);
  });
});

describe("souverains réels et règnes saisis à la main", () => {
  it("écarte personnages de fiction et juntes", () => {
    const typed = (...types: string[]) =>
      ({ id: "Q1", claims: { P31: types.map((t) => item(t)) } }) as WbEntity;
    expect(isHuman(typed("Q5"))).toBe(true);
    expect(isHuman(typed("Q15632617", "Q15773317"))).toBe(false);
    expect(isHuman({ id: "Q1" } as WbEntity)).toBe(true);
  });

  it("rulers.csv : lecture, contrôle et relation", () => {
    const head = "wikidata_id,slug,start,end,source,note\n";
    const slugs = new Map([["empire-azteque", "Q2608489"]]);
    const read = (row: string) => readRulers(head + row, slugs, new Set(["src"]));
    const curatedRulers = read("Q318072,empire-azteque,1427,1440,src,n\n");
    expect(curatedRulers).toEqual([
      { person: "Q318072", polity: "Q2608489", start: 1427, end: 1440 },
    ]);
    expect(() => read("X,empire-azteque,1,2,src,n\n")).toThrow("identifiant « X »");
    expect(() => read("Q1,inconnu,1,2,src,n\n")).toThrow("absent de polities.csv");
    expect(() => read("Q1,empire-azteque,3,2,src,n\n")).toThrow("années « 3 », « 2 »");
    expect(() => read("Q1,empire-azteque,1,2,x,n\n")).toThrow("source « x »");

    const { graph } = buildGraph({
      polities: [{ wikidataId: "Q2608489", startYear: 1325, endYear: 1521, spheres: ["americas"] }],
      polityEntities: new Map(),
      positions: new Map(),
      families: new Map(),
      holders: new Set(),
      events: new Map(),
      entities: new Map([
        ["Q318072", { id: "Q318072", labels: { fr: { value: "Itzcoatl" } } } as WbEntity],
      ]),
      curatedRulers: [...curatedRulers, { person: "Q9", polity: "Q404", start: 1, end: 2 }],
      minYear: 250,
    });
    expect(graph.entities.map((e) => e.slug)).toEqual(["itzcoatl"]);
    expect(graph.relations).toMatchObject([{ predicate: "rules", startYear: 1427, endYear: 1440 }]);
  });
});
