import { describe, expect, it } from "vitest";
import { BATTLES_MAX, INTRO_MAX, intro, mapPanel } from "./panel";

describe("intro", () => {
  it("phrases entières du premier paragraphe, sans parenthèses", () => {
    expect(
      intro(
        "Les Almoravides (arabe : المرابطون) sont une dynastie berbère. Ils fondent Marrakech. Puis ?\nSuite.",
        60,
      ),
    ).toBe("Les Almoravides sont une dynastie berbère.");
    expect(intro("Une phrase. Deux phrases.")).toBe("Une phrase. Deux phrases.");
    expect(intro("دولة أمازيغية. ثم")).toBe("دولة أمازيغية. ثم");
  });

  it("une première phrase trop longue est coupée sur une fin de mot", () => {
    const text = `${"mot ".repeat(200)}fin.`;
    const out = intro(text);
    expect(out.length).toBeLessThanOrEqual(INTRO_MAX);
    expect(out).toMatch(/mot…$/);
  });
});

describe("mapPanel", () => {
  const polities = [
    { wikidataId: "Q1", slug: "almoravides" },
    { wikidataId: "Q2", slug: "vide" },
  ];
  const texts = [{ wikidataId: "Q1", summary: { en: "The Almoravids were Berbers. More." } }];
  const name = (fr: string, en?: string, ar?: string) => ({
    fr,
    ...(en ? { en } : {}),
    ...(ar ? { ar } : {}),
  });
  const graph = {
    entities: [
      {
        wikidataId: "P1",
        kind: "place",
        name: name("Marrakech"),
        location: [-8, 31.6] as [number, number],
      },
      { wikidataId: "P2", kind: "place", name: name("Aghmat") },
      {
        wikidataId: "P3",
        kind: "place",
        name: name("Badajoz"),
        location: [-7, 38.9] as [number, number],
      },
      {
        wikidataId: "E1",
        kind: "event",
        name: name("bataille de Sagrajas", "Battle of Sagrajas", "الزلاقة"),
        altNames: ["Zallaqa"],
      },
      {
        wikidataId: "E2",
        kind: "event",
        name: name("bataille d'Uclès", "Battle of Uclés"),
        location: [-3, 40] as [number, number],
      },
      { wikidataId: "F1", kind: "figure", name: name("Youssef") },
      ...Array.from({ length: BATTLES_MAX + 2 }, (_, i) => ({
        wikidataId: `X${i}`,
        kind: "event",
        name: name(`siège ${i}`),
      })),
    ],
    relations: [
      { subject: "P2", predicate: "capital_of", object: "Q1", startYear: 1058, endYear: 1070 },
      { subject: "P1", predicate: "capital_of", object: "Q1", startYear: 1070, endYear: 1147 },
      { subject: "P1", predicate: "capital_of", object: "Q1", startYear: 1070, endYear: 1147 },
      { subject: "Q404", predicate: "capital_of", object: "Q1", startYear: null, endYear: null },
      { subject: "Q1", predicate: "participant", object: "E2", startYear: 1108, endYear: null },
      { subject: "Q1", predicate: "participant", object: "E1", startYear: 1086, endYear: null },
      { subject: "Q1", predicate: "participant", object: "E1", startYear: 1086, endYear: null },
      { subject: "Q1", predicate: "participant", object: "F1", startYear: 1086, endYear: null },
      { subject: "Q1", predicate: "participant", object: "Q404", startYear: 1100, endYear: null },
      { subject: "Q1", predicate: "participant", object: "E2", startYear: null, endYear: null },
      { subject: "E1", predicate: "located_in", object: "P3", startYear: 1086, endYear: null },
      ...Array.from({ length: BATTLES_MAX + 2 }, (_, i) => ({
        subject: "Q1",
        predicate: "participant",
        object: `X${i}`,
        startYear: 1100 + i,
        endYear: null,
      })),
    ],
  };

  it("introduction, capitales datées, batailles les plus connues par ordre chronologique", () => {
    const out = mapPanel(polities, texts, graph, "en");
    const alm = out.almoravides!;
    expect(alm.intro).toBe("The Almoravids were Berbers. More.");
    expect(alm.capitals).toEqual([
      ["Aghmat", 1058, 1070],
      ["Marrakech", 1070, 1147],
    ]);
    expect(alm.battleCount).toBe(BATTLES_MAX + 4);
    expect(alm.battles).toHaveLength(BATTLES_MAX);
    // Les plus connues d'abord (noms en plusieurs langues), puis rangées par année.
    expect(alm.battles[0]).toEqual(["Battle of Sagrajas", 1086, -7, 38.9, "Badajoz"]);
    expect(alm.battles[1]).toEqual(["Siège 0", 1100, null, null, null]);
    expect(alm.battles.at(-1)).toEqual(["Battle of Uclés", 1108, -3, 40, null]);
    expect(out.vide).toEqual({ capitals: [], battles: [], battleCount: 0 });
  });

  it("belligérants (trois au plus) et illustration autorisée", () => {
    const media = [
      {
        wikidataId: "Q1",
        kind: "illustration",
        url: "https://upload.wikimedia.org/thumb/a/ab/Koubba.jpg/800px-Koubba.jpg",
        author: "Unknown author",
        license: "CC BY-SA 4.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Koubba.jpg",
        allowed: true,
      },
      {
        ...{
          wikidataId: "Q2",
          kind: "illustration",
          url: "u",
          author: null,
          license: "PD",
          sourceUrl: "s",
        },
        allowed: false,
      },
    ];
    const participants = {
      events: { E2: ["Q1", "C", "L", "B"], E1: ["Q1"] },
      names: {
        Q1: { en: "Almoravids" },
        C: { fr: "castille" },
        L: { en: "León" },
        B: { ar: "برشلونة" },
      },
    };
    const out = mapPanel(polities, texts, graph, "en", media, participants);
    const ucles = out.almoravides!.battles.at(-1)!;
    expect(ucles[4]).toBe("Almoravids · Castille · León …");
    // Un seul belligérant connu : le lieu.
    expect(out.almoravides!.battles[0]![4]).toBe("Badajoz");
    expect(out.almoravides!.image).toEqual({
      src: "https://upload.wikimedia.org/thumb/a/ab/Koubba.jpg/500px-Koubba.jpg",
      author: "",
      license: "CC BY-SA 4.0",
      page: "https://commons.wikimedia.org/wiki/File:Koubba.jpg",
    });
    expect(out.vide!.image).toBeUndefined();
  });

  it("en arabe : noms arabes, repli sur une autre langue", () => {
    const alm = mapPanel(polities, texts, graph, "ar").almoravides!;
    expect(alm.battles[0]![0]).toBe("الزلاقة");
    expect(alm.capitals[0]![0]).toBe("Aghmat");
  });
});
