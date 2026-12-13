import { describe, expect, it } from "vitest";
import type { Source } from "../sources";
import type { TradeRoute } from "../trade-routes";
import { smoothPath } from "./curve";
import { mapLayers, type LayersInput } from "./layers";

const entity = (patch: Partial<LayersInput["graph"]["entities"][number]>) => ({
  wikidataId: "Q0",
  kind: "event",
  subtype: "bataille",
  slug: "x",
  name: {},
  startYear: 1000,
  location: [1.23456, 2.34567] as [number, number],
  ...patch,
});

const source: Source = {
  slug: "bovill-golden-trade",
  kind: "etude_moderne",
  author: "E. W. Bovill",
  title: { en: "The Golden Trade of the Moors" },
  originalDate: "1958",
  edition: null,
  isbn: null,
  url: null,
  license: null,
};
const route: TradeRoute = {
  slug: "route-test",
  kind: "terrestre",
  from: 750,
  to: 1100,
  name: { fr: "Route d'essai", en: "Test route", ar: "طريق" },
  sources: ["bovill-golden-trade"],
  goods: ["or", "sel"],
  path: [
    [-4.27, 31.28],
    [-5, 25],
  ],
  stops: [{ at: [-4.27, 31.28], name: { fr: "Sijilmassa", en: "Sijilmasa", ar: "سجلماسة" } }],
};

const input: LayersInput = {
  graph: {
    entities: [
      entity({
        wikidataId: "Q1",
        slug: "siege-de-jerusalem",
        subtype: "siege",
        name: { fr: "siège de Jérusalem", en: "Siege of Jerusalem" },
        startYear: 1099,
        wikipedia: { en: "Siege of Jerusalem (1099)" },
      }),
      entity({
        wikidataId: "Q2",
        slug: "bataille-de-hattin",
        name: { fr: "Bataille de Hattin" },
        startYear: 1187,
        wikipedia: { fr: "Bataille de Hattin" },
      }),
      entity({
        wikidataId: "Q3",
        slug: "bataille-des-mats",
        subtype: "bataille_navale",
        name: { en: "Battle of the Masts" },
        startYear: 655,
      }),
      entity({ wikidataId: "Q4", slug: "sans-position", location: null, name: { fr: "A" } }),
      entity({ wikidataId: "Q5", slug: "sans-nom" }),
      entity({ wikidataId: "Q6", slug: "sans-date", startYear: null, name: { fr: "B" } }),
      entity({
        wikidataId: "Q10",
        kind: "place",
        subtype: "lieu",
        slug: "jerusalem",
        name: { fr: "Jérusalem" },
        startYear: null,
      }),
      entity({
        wikidataId: "Q11",
        kind: "place",
        subtype: "lieu",
        slug: "marrakech",
        name: { fr: "marrakech" },
        location: [-7.98, 31.63],
        startYear: null,
        wikipedia: { fr: "Marrakech" },
      }),
      entity({
        wikidataId: "Q12",
        kind: "place",
        subtype: "lieu",
        slug: "sans-position",
        name: { fr: "C" },
        location: null,
      }),
      entity({
        wikidataId: "Q13",
        kind: "place",
        subtype: "lieu",
        slug: "rabat",
        name: { fr: "Rabat" },
        location: [-6.84, 34.02],
        startYear: 1150,
      }),
      entity({
        wikidataId: "Q20",
        kind: "place",
        subtype: "monument",
        category: "sanctuaire",
        slug: "dome-du-rocher",
        name: { fr: "dôme du Rocher" },
        startYear: 691,
        startPrecision: "year",
      }),
      entity({
        wikidataId: "Q21",
        kind: "place",
        subtype: "monument",
        slug: "chah-e-zindeh",
        name: {},
        startYear: 1100,
        startPrecision: "century",
      }),
    ],
    relations: [
      { subject: "Q1", predicate: "located_in", object: "Q10", startYear: 1099, endYear: null },
      { subject: "Qfat", predicate: "participant", object: "Q1", startYear: 1099, endYear: null },
      { subject: "Qayy", predicate: "participant", object: "Q2", startYear: 1187, endYear: null },
      { subject: "Q11", predicate: "capital_of", object: "Qalm", startYear: 1070, endYear: 1147 },
      { subject: "Q11", predicate: "capital_of", object: "Qalh", startYear: null, endYear: null },
      { subject: "Q11", predicate: "capital_of", object: "Qnone", startYear: 1, endYear: 2 },
      { subject: "Q12", predicate: "capital_of", object: "Qalm", startYear: 1070, endYear: 1080 },
      { subject: "Q11", predicate: "capital_of", object: "Qneg", startYear: 1300, endYear: 1200 },
      { subject: "Q13", predicate: "capital_of", object: "Qalh", startYear: 1631, endYear: null },
      { subject: "Q13", predicate: "capital_of", object: "Qfat", startYear: null, endYear: null },
    ],
  },
  polities: [
    {
      wikidataId: "Qfat",
      slug: "fatimides",
      name: { fr: "Califat fatimide" },
      startYear: 909,
      endYear: 1171,
    },
    {
      wikidataId: "Qayy",
      slug: "ayyoubides",
      name: { fr: "Ayyoubides" },
      startYear: 1171,
      endYear: 1260,
    },
    {
      wikidataId: "Qalm",
      slug: "almoravides",
      name: { fr: "Almoravides" },
      startYear: 1040,
      endYear: 1147,
    },
    {
      wikidataId: "Qalh",
      slug: "alaouites",
      name: { fr: "Alaouites" },
      startYear: 1631,
      endYear: null,
    },
    {
      wikidataId: "Qneg",
      slug: "inverse",
      name: { fr: "Inverse" },
      startYear: null,
      endYear: null,
    },
  ],
  participants: {
    events: { Q2: ["Qjer", "Qtri", "Qtem", "Qayy"], Q3: ["Qrash"] },
    names: {
      Qjer: { fr: "royaume de Jérusalem" },
      Qtri: { fr: "comté de Tripoli" },
      Qtem: { fr: "ordre du Temple" },
      Qrash: { fr: "Califat rachidun" },
    },
  },
  routes: [route],
  sources: [source],
  maxYear: 2026,
};

describe("mapLayers", () => {
  const fr = mapLayers(input, "fr");

  it("batailles : type, année, position arrondie, nom, lieu et lien, par année", () => {
    expect(fr.battles.map((b) => b.id)).toEqual([
      "bataille-des-mats",
      "siege-de-jerusalem",
      "bataille-de-hattin",
    ]);
    expect(fr.battles[1]).toEqual({
      id: "siege-de-jerusalem",
      k: "s",
      y: 1099,
      at: [1.235, 2.346],
      n: "Siège de Jérusalem",
      sides: "Califat fatimide",
      place: "Jérusalem",
      w: "https://en.wikipedia.org/wiki/Siege_of_Jerusalem_(1099)",
    });
    expect(fr.battles[0]).toMatchObject({
      k: "n",
      n: "Battle of the Masts",
      sides: "Califat rachidun",
    });
  });

  it("belligérants : dynasties de l'atlas d'abord, trois au plus", () => {
    expect(fr.battles[2]!.sides).toBe("Ayyoubides · Royaume de Jérusalem · Comté de Tripoli …");
  });

  it("villes : jamais capitales avant leur fondation", () => {
    // Fatimides (909-1171) sans dates : ramenés à la fondation de la ville (1150).
    expect(fr.cities.find((c) => c.id === "rabat")?.c).toEqual([
      ["fatimides", 1150, 1171],
      ["alaouites", 1631, 2026],
    ]);
  });

  it("villes : capitales des dynasties, périodes de la relation ou de la dynastie", () => {
    expect(fr.cities.filter((c) => c.id !== "rabat")).toEqual([
      {
        id: "marrakech",
        at: [-7.98, 31.63],
        n: "Marrakech",
        c: [
          ["almoravides", 1070, 1147],
          ["alaouites", 1631, 2026],
        ],
        w: "https://fr.wikipedia.org/wiki/Marrakech",
      },
    ]);
  });

  it("monuments : catégorie, année et « vers » pour une date imprécise", () => {
    expect(fr.monuments).toEqual([
      { id: "dome-du-rocher", at: [1.235, 2.346], n: "Dôme du Rocher", k: "sanctuaire", y: 691 },
      {
        id: "chah-e-zindeh",
        at: [1.235, 2.346],
        n: "Chah-e-zindeh",
        k: "monument",
        y: 1100,
        circa: true,
      },
    ]);
  });

  it("routes : nom et étapes dans la langue, sources détaillées", () => {
    expect(fr.routes).toEqual([
      {
        id: "route-test",
        kind: "terrestre",
        from: 750,
        to: 1100,
        n: "Route d'essai",
        path: smoothPath(route.path),
        stops: ["Sijilmassa"],
        goods: route.goods,
        src: ["E. W. Bovill, The Golden Trade of the Moors, 1958"],
      },
    ]);
    expect(mapLayers(input, "ar").routes[0]!.stops).toEqual(["سجلماسة"]);
  });
});

describe("mapLayers : personnages", () => {
  const person = (patch: Partial<LayersInput["graph"]["entities"][number]>) =>
    entity({
      kind: "figure",
      subtype: "personnage",
      startYear: 1304,
      endYear: 1369,
      notability: 0,
      ...patch,
    });
  const figuresInput: LayersInput = {
    ...input,
    graph: {
      entities: [
        ...input.graph.entities,
        person({
          wikidataId: "F1",
          slug: "ibn-battuta",
          name: { fr: "ibn Battuta", ar: "ابن بطوطة" },
          roles: [{ fr: "explorateur" }, { en: "geographer" }, {}],
          place: "Q11",
          notability: 168,
          wikipedia: { fr: "Ibn Battûta" },
          famous: "voyage",
        }),
        person({ wikidataId: "F2", slug: "averroes", name: { fr: "Averroès" }, endYear: null }),
        person({ wikidataId: "F3", slug: "non-situe", name: { fr: "Non situé" } }),
        person({ wikidataId: "F4", slug: "sans-nom", name: {} }),
        person({ wikidataId: "F5", slug: "sans-lieu", name: { fr: "X" }, location: null }),
        entity({ wikidataId: "F6", slug: "bataille-liee", name: { fr: "Y" } }),
        person({ wikidataId: "F7", slug: "mahomet", name: { fr: "Mahomet" }, startYear: 571 }),
      ],
      relations: input.graph.relations,
    },
    figureLinks: new Map<string, { slug: string | null; from: number; to: number }>([
      ...["F1", "F2", "F4", "F5", "F6"].map(
        (id): [string, { slug: string; from: number; to: number }] => [
          id,
          { slug: "merinides", from: 1304, to: 1369 },
        ],
      ),
      ["F7", { slug: null, from: 571, to: 632 }],
    ]),
  };

  it("personnages situés : vie, dynastie, rôles, lieu et lien ; les plus connus d'abord", () => {
    const { figures } = mapLayers(figuresInput, "fr");
    expect(figures).toEqual([
      {
        id: "ibn-battuta",
        at: [1.235, 2.346],
        n: "Ibn Battuta",
        from: 1304,
        to: 1369,
        life: [1304, 1369],
        d: "merinides",
        r: 168,
        role: "explorateur, geographer",
        p: "Marrakech",
        w: "https://fr.wikipedia.org/wiki/Ibn_Batt%C3%BBta",
        // Personnage célèbre : son domaine.
        f: "voyage",
      },
      {
        id: "averroes",
        at: [1.235, 2.346],
        n: "Averroès",
        from: 1304,
        to: 1369,
        life: [1304, null],
        d: "merinides",
        r: 0,
      },
      // Sans dynastie (le Prophète, avant tout État de l'atlas) : pas de `d`.
      {
        id: "mahomet",
        at: [1.235, 2.346],
        n: "Mahomet",
        from: 571,
        to: 632,
        life: [571, 1369],
        r: 0,
      },
    ]);
    expect(mapLayers(figuresInput, "ar").figures[0]!.n).toBe("ابن بطوطة");
  });

  it("sans liens : aucun personnage", () => {
    expect(mapLayers(input, "fr").figures).toEqual([]);
  });
});
