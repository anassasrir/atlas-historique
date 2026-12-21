import { describe, expect, it } from "vitest";
import type { WbEntity } from "./wikidata/entities";
import { authorsOf, buildWorks, readWorks, workImage, workPrize, workYear } from "./works";

const HEAD = "wikidata_id,kind,polity,year,name_fr,name_en,name_ar,authors,unesco,note\n";
const polities = new Set(["colombie", "italie"]);

const item = (property: string, id: string) => ({
  rank: "normal" as const,
  mainsnak: { snaktype: "value" as const, property, datavalue: { type: "x", value: { id } } },
});
const text = (property: string, value: string) => ({
  rank: "normal" as const,
  mainsnak: { snaktype: "value" as const, property, datavalue: { type: "string", value } },
});
const time = (property: string, year: number) => ({
  rank: "normal" as const,
  mainsnak: {
    snaktype: "value" as const,
    property,
    datavalue: { type: "time", value: { time: `+${year}-00-00T00:00:00Z`, precision: 9 } },
  },
});
const entity = (id: string, claims: WbEntity["claims"] = {}, fr = id): WbEntity => ({
  id,
  labels: { fr: { value: fr } },
  claims,
});

describe("readWorks", () => {
  it("lit l'année, les noms, les auteurs et l'UNESCO saisis à la main", () => {
    const csv = `${HEAD}Q1,film,italie,,,,,,,
Q2,livre,colombie,1967,Cent ans,,,Q5;Q6,,
Q3,musique,colombie,-,,,,,2015,`;
    expect(readWorks(csv, polities)).toEqual([
      { wikidataId: "Q1", kind: "film", polity: "italie", name: {}, unesco: false },
      {
        wikidataId: "Q2",
        kind: "livre",
        polity: "colombie",
        year: 1967,
        name: { fr: "Cent ans" },
        authors: ["Q5", "Q6"],
        unesco: false,
      },
      {
        wikidataId: "Q3",
        kind: "musique",
        polity: "colombie",
        year: null,
        name: {},
        unesco: true,
      },
    ]);
  });

  it.each([
    ["X1,film,italie,,,,,,,", "identifiant"],
    ["Q1,jeu,italie,,,,,,,", "type"],
    ["Q1,film,atlantide,,,,,,,", "pays"],
    ["Q1,film,italie,vers 1900,,,,,,", "année"],
    ["Q1,film,italie,,,,,Fellini,,", "auteurs"],
    ["Q1,film,italie,,,,,,oui,", "UNESCO"],
    ["Q1,film,italie,,,,,,,\nQ1,film,italie,,,,,,,", "double"],
  ])("refuse %s", (row, message) => {
    expect(() => readWorks(HEAD + row, polities)).toThrow(message);
  });
});

describe("lecture de Wikidata", () => {
  it("auteurs : réalisateur, écrivain ; compositeur avant l'interprète, deux au plus", () => {
    const e = entity("Q1", {
      P57: [item("P57", "Q10"), item("P57", "Q11"), item("P57", "Q12")],
      P175: [item("P175", "Q20")],
    });
    expect(authorsOf(e, "film")).toEqual(["Q10", "Q11"]);
    expect(authorsOf(e, "livre")).toEqual([]);
    expect(authorsOf(e, "musique")).toEqual(["Q20"]);
  });

  it("année : sortie avant création ; aucune pour un genre musical", () => {
    const e = entity("Q1", {
      P577: [time("P577", 1960), time("P577", 1959)],
      P571: [time("P571", 1950)],
    });
    expect(workYear(e, "film")).toBe(1959);
    expect(workYear(e, "musique")).toBeNull();
    expect(workYear(entity("Q2"), "film")).toBeNull();
  });

  it("prix : le plus important seulement", () => {
    const e = entity("Q1", { P166: [item("P166", "Q105304"), item("P166", "Q179808")] });
    expect(workPrize(e)).toBe("palme-dor");
    expect(workPrize(entity("Q2"))).toBeNull();
  });

  it("image : l'affiche libre d'abord, jamais un nom sensible (décision 0005)", () => {
    expect(
      workImage(
        entity("Q1", { P18: [text("P18", "Set.jpg")], P3383: [text("P3383", "Poster.jpg")] }),
      ),
    ).toBe("Poster.jpg");
    expect(workImage(entity("Q2", { P18: [text("P18", "Prophet.jpg")] }))).toBeNull();
  });
});

describe("buildWorks", () => {
  it("complète la liste et signale les éléments introuvables", () => {
    const entities = new Map([
      [
        "Q1",
        entity("Q1", { P57: [item("P57", "Q10")], P3259: [item("P3259", "Q877988")] }, "Film"),
      ],
      ["Q10", entity("Q10", {}, "Réalisatrice")],
      ["Q3", { ...entity("Q3"), missing: "" }],
    ]);
    const csv = `${HEAD}Q1,film,italie,1960,,,,,,\nQ2,film,italie,,,,,,,\nQ3,film,italie,,,,,,,`;
    const { works, missing } = buildWorks(
      readWorks(csv, polities),
      entities,
      new Map([["Q1", 12]]),
    );
    expect(missing).toEqual(["Q2", "Q3"]);
    expect(works).toEqual([
      expect.objectContaining({
        wikidataId: "Q1",
        name: { fr: "Film" },
        year: 1960,
        authors: [{ wikidataId: "Q10", name: { fr: "Réalisatrice" } }],
        unesco: true,
        languages: 12,
        prize: null,
        image: null,
      }),
    ]);
  });

  it("garde l'année de Wikidata, zéro langue inconnue, et ignore un auteur introuvable", () => {
    const entities = new Map([["Q1", entity("Q1", { P57: [item("P57", "Q9")] })]]);
    const { works } = buildWorks(
      readWorks(`${HEAD}Q1,film,italie,,,,,,,`, polities),
      entities,
      new Map(),
    );
    expect(works[0]).toMatchObject({ year: null, authors: [], languages: 0 });
  });
});
