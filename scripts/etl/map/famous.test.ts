import { describe, expect, it } from "vitest";
import type { GraphEntity } from "../graph";
import { contemporaryOf, MIN_OVERLAP, mapFamous, readContemporaries } from "./famous";

const HEAD = "wikidata_id,name_fr,name_en,name_ar,born,died,source,note\n";
const CSV = `${HEAD}Q1067,Dante,Dante,دانتي,1265,1321,wikidata,n
Q1401,Pétrarque,Petrarch,,1304,1374,wikidata,n
Q7226,Jeanne d'Arc,Joan of Arc,,1412,1431,wikidata,n
`;

describe("repères mondiaux", () => {
  it("lit noms et dates, refuse les lignes incomplètes", () => {
    const list = readContemporaries(CSV);
    expect(list[0]).toEqual({
      wikidataId: "Q1067",
      name: { fr: "Dante", en: "Dante", ar: "دانتي" },
      born: 1265,
      died: 1321,
    });
    expect(() => readContemporaries(`${HEAD}X,a,b,,1,2,w,n\n`)).toThrow("identifiant « X »");
    expect(() => readContemporaries(`${HEAD}Q1,,b,,1,2,w,n\n`)).toThrow("nom français");
    expect(() => readContemporaries(`${HEAD}Q1,a,b,,,2,w,n\n`)).toThrow("dates");
    expect(() => readContemporaries(`${HEAD}Q1,a,b,,1,x,w,n\n`)).toThrow("dates");
    expect(() => readContemporaries(`${HEAD}Q1,a,b,,9,2,w,n\n`)).toThrow("dates");
    expect(() => readContemporaries(`${HEAD}Q1,a,b,,1,2,,n\n`)).toThrow("source manquante");
  });

  it("choisit le plus long recouvrement, au moins MIN_OVERLAP ans", () => {
    const list = readContemporaries(CSV);
    // Ibn Khaldoun (1332-1406) : Pétrarque (42 ans) plutôt que Jeanne d'Arc (absente).
    expect(contemporaryOf([1332, 1406], list)?.name.fr).toBe("Pétrarque");
    // Ibn Battuta (1304-1369) : Pétrarque (65 ans) plutôt que Dante (17 ans).
    expect(contemporaryOf([1304, 1369], list)?.name.fr).toBe("Pétrarque");
    expect(contemporaryOf([1420, 1420 + MIN_OVERLAP - 2], list)).toBeUndefined();
    expect(contemporaryOf([700, 760], list)).toBeUndefined();
    // Un repère n'est pas son propre contemporain.
    expect(contemporaryOf([1304, 1374], list, "Q1401")?.name.fr).toBe("Dante");
  });
});

describe("mapFamous", () => {
  const entity = (over: Partial<GraphEntity>) =>
    ({
      wikidataId: "Q9294",
      slug: "ibn-khaldoun",
      name: {},
      startYear: 1332,
      endYear: 1406,
      ...over,
    }) as GraphEntity;
  const entities = [
    entity({
      famous: "histoire",
      name: { ar: "ابن خلدون" },
      works: [{ fr: "Muqaddima", en: "Muqaddimah" }, {}],
    }),
    entity({ wikidataId: "Q2", slug: "sans-bio", famous: "arts", startYear: null, endYear: null }),
    entity({ wikidataId: "Q3", slug: "pas-celebre" }),
  ];
  const intros = { Q9294: { fr: ["Historien."], en: ["Historian."] } };
  const list = readContemporaries(CSV);

  it("biographie, œuvres et contemporain dans la langue, avec repli signalé", () => {
    expect(mapFamous(entities, intros, list, "fr")).toEqual({
      "ibn-khaldoun": {
        ar: "ابن خلدون",
        bio: ["Historien."],
        works: ["Muqaddima"],
        con: ["Pétrarque", 1304, 1374],
      },
      "sans-bio": {},
    });
    const ar = mapFamous(entities, intros, list, "ar")["ibn-khaldoun"]!;
    expect(ar).toMatchObject({ bio: ["Historian."], lang: "en", works: ["Muqaddimah"] });
    expect(ar.ar).toBeUndefined();
    // Nom arabe absent : repli sur l'anglais.
    expect(ar.con).toEqual(["Petrarch", 1304, 1374]);
  });
});
