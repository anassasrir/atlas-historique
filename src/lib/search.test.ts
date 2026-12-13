import { describe, expect, it } from "vitest";
import { buildSearchIndex, entryHref, search, type SearchSource } from "./search";

const SOURCES: SearchSource[] = [
  {
    kind: "figures",
    id: "youssef-ibn-tachfine",
    label: "Youssef ibn Tachfine",
    detail: "1009 – 1106",
    names: ["Yusuf ibn Tashfin", "يوسف بن تاشفين"],
    weight: 50,
  },
  {
    kind: "dynasties",
    id: "almoravides",
    label: "Almoravides",
    detail: "1040 – 1147",
    names: ["Almoravid dynasty", "الدولة المرابطية"],
    weight: 1000,
  },
  {
    kind: "battles",
    id: "bataille-de-sagrajas",
    label: "Bataille de Sagrajas",
    detail: "1086",
    names: [undefined, ""],
    weight: 0,
  },
  {
    kind: "places",
    id: "marrakech",
    label: "Marrakech",
    detail: "",
    names: ["Marrakesh", "مراكش"],
    weight: 500,
  },
  {
    kind: "figures",
    id: "ibn-youssef",
    label: "Ali ben Youssef",
    detail: "",
    names: [],
    weight: 900,
  },
];
const INDEX = buildSearchIndex(SOURCES);

describe("buildSearchIndex", () => {
  it("garde les noms normalisés, sans doublons ni vides", () => {
    expect(INDEX[2]).toEqual([
      2,
      "bataille-de-sagrajas",
      "Bataille de Sagrajas",
      "1086",
      "bataille de sagrajas",
      0,
    ]);
    expect(INDEX[0]![4]).toBe("youssef ibn tachfine | yusuf ibn tashfin | يوسف بن تاشفين");
  });

  it("sans nom dans la langue : premier nom connu, sinon l'identifiant (v0.4.0, « ra »)", () => {
    const [named, bare] = buildSearchIndex([
      {
        kind: "dynasties",
        id: "qasimides",
        label: undefined as unknown as string,
        detail: "",
        names: [undefined, "Rassid dynasty", "بنو الرسي"],
        weight: 1000,
      },
      { kind: "dynasties", id: "sans-nom", label: "", detail: "", names: [], weight: 0 },
    ]);
    expect(named![2]).toBe("Rassid dynasty");
    expect(bare![2]).toBe("sans-nom");
    expect(search([named!, bare!], "ra").map((e) => e[1])).toEqual(["qasimides"]);
  });

  it("adresse d'une entrée", () => {
    expect(entryHref("musulman", INDEX[3]!)).toBe("/musulman/places/marrakech");
  });
});

describe("search", () => {
  it("trouve la même entité en latin et en arabe, avec ou sans voyelles", () => {
    expect(search(INDEX, "يُوسُف")[0]![1]).toBe("youssef-ibn-tachfine");
    expect(search(INDEX, "Youssef")[0]![1]).toBe("youssef-ibn-tachfine");
    expect(search(INDEX, "MARRAKÈCH")[0]![1]).toBe("marrakech");
    expect(search(INDEX, "مراكش")[0]![1]).toBe("marrakech");
  });

  it("le nom qui commence par la requête passe avant un mot, puis le poids", () => {
    // « Youssef ibn Tachfine » commence par « youssef » ; « Ali ben Youssef », plus connu, après.
    expect(search(INDEX, "youss").map((e) => e[1])).toEqual([
      "youssef-ibn-tachfine",
      "ibn-youssef",
    ]);
  });

  it("tous les mots doivent être présents ; au plus `max`", () => {
    expect(search(INDEX, "ibn tash").map((e) => e[1])).toEqual(["youssef-ibn-tachfine"]);
    expect(search(INDEX, "a", 10)).toEqual([]);
    expect(search(INDEX, "ra", 1)).toHaveLength(1);
  });

  it("une partie de mot au milieu est trouvée en dernier", () => {
    expect(search(INDEX, "rajas").map((e) => e[1])).toEqual(["bataille-de-sagrajas"]);
  });

  it("une entrée sans nom affiché (index altéré) ne fait pas planter la recherche", () => {
    const broken = [2, "x", null, "", "rabat", 0] as unknown as (typeof INDEX)[number];
    expect(search([broken], "ra").map((e) => e[1])).toEqual(["x"]);
  });

  it("à rang et poids égaux, le nom le plus court d'abord", () => {
    const index = buildSearchIndex([
      { kind: "places", id: "long", label: "Fès el-Bali", detail: "", names: [], weight: 0 },
      { kind: "places", id: "court", label: "Fès", detail: "", names: [], weight: 0 },
    ]);
    expect(search(index, "fes").map((e) => e[1])).toEqual(["court", "long"]);
  });
});
