import { describe, expect, it } from "vitest";
import {
  ISLAM,
  MIN_SITELINKS,
  ROLES_MAX,
  buildFigures,
  discoveryQuery,
  enrich,
  mainPlace,
  majorWorks,
  distinctRoles,
  mergeCurated,
  notabilityQuery,
  orderedRoles,
  readCuratedFigures,
  roleLabel,
  sitelinkCount,
  WORKS_MAX,
} from "./figures";
import type { WbClaim, WbEntity } from "./wikidata/entities";

// --- Constructeurs de déclarations Wikidata ---------------------------------------------------
const item = (id: string): WbClaim => ({
  rank: "normal",
  mainsnak: {
    snaktype: "value",
    property: "P",
    datavalue: { type: "wikibase-entityid", value: { id } },
  },
});
const time = (year: number): WbClaim => ({
  rank: "normal",
  mainsnak: {
    snaktype: "value",
    property: "P",
    datavalue: {
      type: "time",
      value: { time: `+${String(year).padStart(4, "0")}-00-00T00:00:00Z`, precision: 9 },
    },
  },
});
const text = (value: string, language: string): WbClaim => ({
  rank: "normal",
  mainsnak: {
    snaktype: "value",
    property: "P",
    datavalue: { type: "monolingualtext", value: { text: value, language } },
  },
});
const point = (longitude: number, latitude: number): WbClaim => ({
  rank: "normal",
  mainsnak: {
    snaktype: "value",
    property: "P625",
    datavalue: { type: "globecoordinate", value: { longitude, latitude } },
  },
});
const label = (fr: string, en = fr) => ({ fr: { value: fr }, en: { value: en } });

describe("discoveryQuery", () => {
  it("personnes musulmanes nées entre 560 et 1960, au-dessus du seuil", () => {
    const q = discoveryQuery();
    expect(q).toContain(`?n >= ${MIN_SITELINKS}`);
    expect(q).toContain(`wd:${ISLAM[0]}`);
    expect(q).toContain("YEAR(?born) >= 560 && YEAR(?born) <= 1960");
    expect(discoveryQuery(50)).toContain("?n >= 50");
  });
});

describe("orderedRoles et distinctRoles", () => {
  const bardot = {
    id: "Q1",
    claims: { P106: [item("Q177220"), item("Q18814623"), item("Q33999")] },
  };

  it("le métier du domaine passe d'abord, sinon l'ordre de Wikidata", () => {
    expect(orderedRoles(bardot as WbEntity, "cinema")).toEqual(["Q33999", "Q177220", "Q18814623"]);
    expect(orderedRoles(bardot as WbEntity, "politique")).toEqual([
      "Q177220",
      "Q18814623",
      "Q33999",
    ]);
    expect(orderedRoles(bardot as WbEntity)[0]).toBe("Q177220");
  });

  it("sans répétition du même métier", () => {
    const roles = [{ fr: "acteur" }, { fr: "acteur de cinéma" }, { en: "singer" }, { ar: "كاتب" }];
    expect(distinctRoles(roles)).toEqual([{ fr: "acteur" }, { en: "singer" }, { ar: "كاتب" }]);
  });
});

describe("notabilityQuery", () => {
  it("demande le nombre d'éditions des personnes données", () => {
    const q = notabilityQuery(["Q5878", "Q41718"]);
    expect(q).toContain("wd:Q5878 wd:Q41718");
    expect(q).toContain("wikibase:sitelinks ?n");
  });
});

describe("readCuratedFigures", () => {
  const sources = new Set(["ei2"]);
  const head = "wikidata_id,source,note\n";

  it("lit identifiant et source", () => {
    expect(readCuratedFigures(`${head}Q182363,ei2,fondatrice de la Qarawiyyin\n`, sources)).toEqual(
      [{ wikidataId: "Q182363", source: "ei2" }],
    );
  });

  it("refuse identifiant invalide, doublon, source inconnue et note vide", () => {
    expect(() => readCuratedFigures(`${head}X1,ei2,n\n`, sources)).toThrow("identifiant « X1 »");
    expect(() => readCuratedFigures(`${head},ei2,n\n`, sources)).toThrow("identifiant «  »");
    expect(() => readCuratedFigures(`${head}Q1,ei2,n\nQ1,ei2,n\n`, sources)).toThrow(
      "ligne 3 : Q1 en double",
    );
    expect(() => readCuratedFigures(`${head}Q1,autre,n\n`, sources)).toThrow("« autre » inconnue");
    expect(() => readCuratedFigures(`${head}Q1,,n\n`, sources)).toThrow("«  » inconnue");
    expect(() => readCuratedFigures(`${head}Q1,ei2,\n`, sources)).toThrow("note manquante");
  });
});

describe("sitelinkCount", () => {
  it("éditions de Wikipédia, hors projets frères", () => {
    const e = {
      id: "Q1",
      sitelinks: { frwiki: {}, enwiki: {}, commonswiki: {}, frwikisource: {} },
    } as unknown as WbEntity;
    expect(sitelinkCount(e)).toBe(2);
    expect(sitelinkCount({ id: "Q2" })).toBe(0);
  });
});

describe("mainPlace", () => {
  it("activité, sinon mort, sinon naissance", () => {
    expect(mainPlace({ id: "Q1", claims: { P937: [item("A")], P20: [item("D")] } })).toBe("A");
    expect(mainPlace({ id: "Q1", claims: { P20: [item("D")], P19: [item("B")] } })).toBe("D");
    expect(mainPlace({ id: "Q1", claims: { P19: [item("B")] } })).toBe("B");
    expect(mainPlace({ id: "Q1" })).toBeNull();
  });
});

describe("roleLabel", () => {
  const historian: WbEntity = {
    id: "Q201788",
    labels: label("historien ou historienne", "historian"),
    claims: {
      P3321: [text("historien", "fr"), text("مؤرخ", "ar"), text("Historiker", "de")],
      P2521: [text("historienne", "fr")],
    },
  };

  it("accorde au sexe quand Wikidata donne la forme", () => {
    expect(roleLabel(historian, "Q6581097")).toEqual({
      fr: "historien",
      en: "historian",
      ar: "مؤرخ",
    });
    expect(roleLabel(historian, "Q6581072").fr).toBe("historienne");
  });

  it("sinon le libellé", () => {
    expect(roleLabel(historian, undefined).fr).toBe("historien ou historienne");
    expect(roleLabel(historian, "Q1097630").fr).toBe("historien ou historienne");
    expect(roleLabel({ ...historian, claims: {} }, "Q6581097").fr).toBe("historien ou historienne");
  });
});

describe("buildFigures", () => {
  const fes: WbEntity = {
    id: "Q80985",
    labels: label("Fès", "Fez"),
    claims: { P625: [point(-5, 34)] },
  };
  const nowhere: WbEntity = { id: "Q9", labels: label("Nulle part") };
  const roles = ["R1", "R2", "R3", "R4"].map((id): WbEntity => ({
    id,
    labels: id === "R4" ? {} : label(`rôle ${id}`),
  }));
  const person = (id: string, name: string, claims: WbEntity["claims"]): WbEntity => ({
    id,
    labels: label(name),
    aliases: { fr: [{ value: `${name} bis` }] },
    claims,
    sitelinks: { frwiki: { title: name } },
  });
  const entities = new Map<string, WbEntity>(
    [
      fes,
      nowhere,
      ...roles,
      person("Q1", "Ibn Battuta", {
        P569: [time(1304)],
        P570: [time(1369)],
        P937: [item("Q80985")],
        P21: [item("Q6581097")],
        P106: [item("R4"), item("R1"), item("ABSENT"), item("R2"), item("R3")],
      }),
      person("Q2", "Sans dates", { P937: [item("Q80985")] }),
      person("Q3", "Sans lieu", { P569: [time(900)] }),
      person("Q4", "Lieu sans coordonnées", { P570: [time(900)], P19: [item("Q9")] }),
      person("Q5", "Ibn Battuta", { P570: [time(1400)], P20: [item("Q80985")] }),
      { id: "Q7", claims: { P569: [time(1000)], P19: [item("Q80985")] } },
      person("Q8", "Saladin", { P569: [time(1137)], P570: [time(1193)], P19: [item("Q80985")] }),
      person("Q10", "Ibn Rushd", { P569: [time(1126)], P570: [time(1198)], P19: [item("Q9")] }),
    ].map((e) => [e.id, e]),
  );

  const { figures, known, dropped } = buildFigures({
    ids: ["Q1", "Q2", "Q3", "Q4", "Q5", "Q6", "Q7", "Q8", "Q10"],
    notability: new Map([["Q1", 168]]),
    entities,
    known: new Set(["Q8"]),
    taken: new Set(["deja-pris", "saladin"]),
    curated: new Map([
      [
        "Q10",
        {
          wikidataId: "Q10",
          source: "ei2",
          place: "Q80985",
          polity: null,
          name: { fr: "Ibn Rushd (Averroès)" },
          role: { fr: "philosophe" },
        },
      ],
    ]),
  });

  it("personnage : dates, lieu principal, rôles, notoriété", () => {
    expect(figures[0]).toMatchObject({
      kind: "figure",
      subtype: "personnage",
      wikidataId: "Q1",
      slug: "ibn-battuta",
      name: { fr: "Ibn Battuta" },
      altNames: ["Ibn Battuta bis"],
      startYear: 1304,
      endYear: 1369,
      location: [-5, 34],
      place: "Q80985",
      roles: [
        { fr: "rôle R1", en: "rôle R1" },
        { fr: "rôle R2", en: "rôle R2" },
      ],
      notability: 168,
      wikipedia: { fr: "Ibn Battuta" },
    });
    expect(figures[0]!.roles).toHaveLength(ROLES_MAX);
  });

  it("ajout manuel : au moins le seuil ; slug déjà pris : suffixé de l'identifiant", () => {
    expect(figures[1]).toMatchObject({
      wikidataId: "Q5",
      slug: "ibn-battuta-q5",
      startYear: null,
      endYear: 1400,
      roles: [],
      notability: MIN_SITELINKS,
    });
    expect(figures[2]).toMatchObject({ wikidataId: "Q7", slug: "q7", endYear: null });
  });

  it("corrections de figures.csv : lieu, dynastie, nom et rôle", () => {
    expect(figures.at(-1)).toMatchObject({
      wikidataId: "Q10",
      slug: "ibn-rushd-averroes",
      name: { fr: "Ibn Rushd (Averroès)", en: "Ibn Rushd" },
      place: "Q80985",
      location: [-5, 34],
      polity: null,
      roles: [{ fr: "philosophe" }],
    });
  });

  it("souverain déjà dans le graphe : rendu à part, slug inchangé", () => {
    expect(known).toHaveLength(1);
    expect(known[0]).toMatchObject({ wikidataId: "Q8", slug: "saladin", location: [-5, 34] });
  });

  it("écarte sans dates, sans lieu situé, introuvable ; ignore les souverains connus", () => {
    expect(dropped).toEqual([
      { id: "Q2", reason: "sans dates" },
      { id: "Q3", reason: "sans lieu situé" },
      { id: "Q4", reason: "sans lieu situé" },
      { id: "Q6", reason: "introuvable" },
    ]);
    expect(figures.map((f) => f.wikidataId)).toEqual(["Q1", "Q5", "Q7", "Q10"]);
  });

  it("sans slugs déjà pris", () => {
    const { figures } = buildFigures({
      ids: ["Q1"],
      notability: new Map(),
      entities,
      known: new Set(),
    });
    expect(figures[0]).toMatchObject({ slug: "ibn-battuta", notability: MIN_SITELINKS });
  });
});

describe("readCuratedFigures : corrections", () => {
  const head =
    "wikidata_id,source,note,place,polity,name_fr,name_en,name_ar,role_fr,role_en,role_ar\n";
  const sources = new Set(["ei2"]);
  const slugs = new Set(["republique-du-rif"]);

  it("lieu, dynastie (`-` : aucune), nom et rôle par langue", () => {
    expect(
      readCuratedFigures(
        `${head}Q202650,ei2,n,Q412703,republique-du-rif,Abdelkrim,,,résistant,,\nQ9458,ei2,n,,-,,,,,prophet,\n`,
        sources,
        slugs,
      ),
    ).toEqual([
      {
        wikidataId: "Q202650",
        source: "ei2",
        place: "Q412703",
        polity: "republique-du-rif",
        name: { fr: "Abdelkrim" },
        role: { fr: "résistant" },
      },
      { wikidataId: "Q9458", source: "ei2", polity: null, role: { en: "prophet" } },
    ]);
  });

  it("refuse un lieu invalide et une dynastie inconnue", () => {
    expect(() => readCuratedFigures(`${head}Q1,ei2,n,Ajdir,,,,,,,\n`, sources)).toThrow(
      "lieu « Ajdir »",
    );
    expect(() => readCuratedFigures(`${head}Q1,ei2,n,,rif,,,,,,\n`, sources, slugs)).toThrow(
      "dynastie « rif » inconnue",
    );
    // Sans liste de slugs : la dynastie n'est pas vérifiée.
    expect(readCuratedFigures(`${head}Q1,ei2,n,,rif,,,,,,\n`, sources)[0]!.polity).toBe("rif");
  });
});

describe("enrich", () => {
  const figure = {
    roles: [{ fr: "sultan" }],
    place: "Q1",
    notability: 120,
    location: [1, 2] as [number, number],
    wikipedia: { fr: "Saladin" },
    polity: null,
  } as unknown as Parameters<typeof enrich>[1];

  it("complète rôles, lieu, notoriété ; position et liens seulement s'ils manquent", () => {
    const ruler = { name: { fr: "Salah ad-Din" }, location: null } as unknown as Parameters<
      typeof enrich
    >[0];
    enrich(ruler, figure, { wikidataId: "Q8", source: "ei2", name: { fr: "Saladin" } });
    expect(ruler).toMatchObject({
      name: { fr: "Saladin" },
      roles: [{ fr: "sultan" }],
      place: "Q1",
      notability: 120,
      location: [1, 2],
      wikipedia: { fr: "Saladin" },
      polity: null,
    });

    const placed = {
      name: { fr: "X" },
      location: [9, 9],
      wikipedia: { en: "X" },
    } as unknown as Parameters<typeof enrich>[0];
    enrich(placed, { ...figure, polity: undefined } as typeof figure);
    expect(placed).toMatchObject({ name: { fr: "X" }, location: [9, 9], wikipedia: { en: "X" } });
    expect("polity" in placed).toBe(false);
  });
});

describe("personnages célèbres", () => {
  const sources = new Set(["ei2"]);
  const head = "wikidata_id,domain,source,note,place,polity,name_fr,name_en,name_ar\n";

  it("lit le domaine et refuse un domaine inconnu, avec le nom du fichier", () => {
    const [ibnSina] = readCuratedFigures(
      `${head}Q8011,medecine,ei2,liste Lumni,,,Ibn Sina (Avicenne),,\n`,
      sources,
      undefined,
      "famous-figures.csv",
    );
    expect(ibnSina).toMatchObject({ domain: "medecine", name: { fr: "Ibn Sina (Avicenne)" } });
    expect(() =>
      readCuratedFigures(
        `${head}Q1,cuisine,ei2,n,,,,,\n`,
        sources,
        undefined,
        "famous-figures.csv",
      ),
    ).toThrow("famous-figures.csv, ligne 2 : domaine « cuisine » inconnu");
  });

  it("un personnage ne peut être dans les deux listes", () => {
    const a = { wikidataId: "Q1", source: "ei2" };
    const b = { wikidataId: "Q2", source: "ei2", domain: "arts" as const };
    expect([...mergeCurated([a], [b]).keys()]).toEqual(["Q1", "Q2"]);
    expect(() => mergeCurated([a], [{ ...a, domain: "arts" }])).toThrow(
      "Q1 dans deux listes de personnages",
    );
  });

  it("œuvres majeures : noms connus seulement, au plus WORKS_MAX", () => {
    const works = ["W1", "W2", "W3", "W4", "W5"].map((id): WbEntity => ({
      id,
      labels: label(`Œuvre ${id}`),
    }));
    const entities = new Map<string, WbEntity>([
      ...works.map((w) => [w.id, w] as const),
      ["W0", { id: "W0", labels: {} }],
    ]);
    const author: WbEntity = {
      id: "Q8011",
      labels: label("Avicenne"),
      claims: { P800: ["W0", "ABSENT", "W1", "W2", "W3", "W4", "W5"].map(item) },
    };
    const found = majorWorks(author, entities);
    expect(found).toHaveLength(WORKS_MAX);
    expect(found[0]).toEqual({ fr: "Œuvre W1", en: "Œuvre W1" });
  });

  it("buildFigures garde domaine et œuvres ; enrich les reporte sur un souverain", () => {
    const fes: WbEntity = { id: "Q80985", labels: label("Fès"), claims: { P625: [point(-5, 34)] } };
    const book: WbEntity = { id: "W1", labels: label("Muqaddima") };
    const khaldun: WbEntity = {
      id: "Q9294",
      labels: label("Ibn Khaldoun"),
      claims: {
        P569: [time(1332)],
        P570: [time(1406)],
        P937: [item("Q80985")],
        P800: [item("W1")],
      },
    };
    const plain: WbEntity = {
      id: "Q5",
      labels: label("Sans œuvre"),
      claims: { P569: [time(1332)], P937: [item("Q80985")] },
    };
    const { figures, known } = buildFigures({
      ids: ["Q9294", "Q5", "Q8"],
      notability: new Map(),
      entities: new Map([
        ["Q80985", fes],
        ["W1", book],
        ["Q9294", khaldun],
        ["Q5", { ...plain }],
        ["Q8", { ...plain, id: "Q8", labels: label("Saladin") }],
      ]),
      known: new Set(["Q8"]),
      curated: new Map([
        ["Q9294", { wikidataId: "Q9294", source: "ei2", domain: "histoire" as const }],
        ["Q8", { wikidataId: "Q8", source: "ei2", domain: "politique" as const }],
      ]),
    });
    expect(figures[0]).toMatchObject({ famous: "histoire", works: [{ fr: "Muqaddima" }] });
    expect("famous" in figures[1]!).toBe(false);
    // Personnage célèbre sans œuvre connue : pas de liste vide.
    expect(known[0]).toMatchObject({ famous: "politique" });
    expect("works" in known[0]!).toBe(false);
    const ruler = { name: { fr: "Saladin" }, location: null } as unknown as Parameters<
      typeof enrich
    >[0];
    enrich(ruler, { ...known[0]!, works: [{ fr: "Lettres" }] });
    expect(ruler).toMatchObject({ famous: "politique", works: [{ fr: "Lettres" }] });
  });
});

describe("regional-figures.csv", () => {
  const head = "wikidata_id,domain,spheres,source,note,place,polity\n";
  const read = (row: string) =>
    readCuratedFigures(head + row, new Set(["src"]), undefined, "regional-figures.csv");

  it("lit les sphères et les donne au personnage", () => {
    const [cortes] = read("Q7326,politique,european;americas,src,n,Q1489,-\n");
    expect(cortes!.spheres).toEqual(["european", "americas"]);
    expect(() => read("Q7326,politique,mars,src,n,,\n")).toThrow("sphères « mars »");
  });
});
