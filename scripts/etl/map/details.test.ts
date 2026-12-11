import { describe, expect, it } from "vitest";
import { mapDetails, shortSummary, SUMMARY_MAX } from "./details";

describe("shortSummary", () => {
  it("garde la première phrase, sans les parenthèses", () => {
    expect(
      shortSummary(
        "Les Almoravides (de l'arabe : المرابطون (al-Morabiṭoun)) sont une dynastie berbère. Le mouvement naît vers 1040.\nSuite.",
      ),
    ).toBe("Les Almoravides sont une dynastie berbère.");
    expect(shortSummary("الدولة المرابطية (المرابطون) دولة أمازيغية. ثم")).toBe(
      "الدولة المرابطية دولة أمازيغية.",
    );
    expect(shortSummary("Sans point final")).toBe("Sans point final");
  });

  it("coupe une phrase trop longue sur une fin de mot", () => {
    const long = `${"mot ".repeat(80)}fin.`;
    const short = shortSummary(long);
    expect(short.length).toBeLessThanOrEqual(SUMMARY_MAX);
    expect(short).toMatch(/mot…$/);
    expect(shortSummary("x".repeat(300))).toHaveLength(SUMMARY_MAX);
  });
});

describe("mapDetails", () => {
  const polities = [
    { wikidataId: "Q75613", slug: "almoravides" },
    { wikidataId: "Q2", slug: "sans-texte" },
  ];
  const texts = [
    {
      wikidataId: "Q75613",
      summary: { en: "The Almoravids were a Berber dynasty.", ar: "المرابطون دولة." },
      wikipedia: {
        en: { url: "https://en.wikipedia.org/wiki/Almoravid_dynasty" },
        ar: { url: "https://ar.wikipedia.org/wiki/x" },
      },
    },
  ];
  const rule = (subject: string, startYear: number | null, endYear: number | null) => ({
    subject,
    predicate: "rules",
    object: "Q75613",
    startYear,
    endYear,
  });
  const graph = {
    entities: [
      { wikidataId: "Q1", name: { fr: "Youssef ben Tachfine", ar: "يوسف بن تاشفين" } },
      { wikidataId: "Q3", name: { en: "Ali ibn Yusuf" } },
      { wikidataId: "Q4", name: {} },
    ],
    relations: [
      rule("Q3", 1106, 1143),
      rule("Q1", 1061, 1106),
      rule("Q1", 1061, 1106),
      rule("Q1", null, 1106),
      rule("Q4", 1143, 1145),
      { ...rule("Q1", 1061, 1106), predicate: "capital_of" },
    ],
  };

  it("résumé de la langue, sinon repli signalé ; souverains datés et dédoublonnés", () => {
    const fr = mapDetails(polities, texts, graph, "fr");
    expect(fr.almoravides).toEqual({
      summary: "The Almoravids were a Berber dynasty.",
      lang: "en",
      url: "https://en.wikipedia.org/wiki/Almoravid_dynasty",
      rulers: [
        ["Youssef ben Tachfine", 1061, 1106],
        ["Ali ibn Yusuf", 1106, 1143],
      ],
    });
    expect(fr["sans-texte"]).toEqual({ rulers: [] });
    const ar = mapDetails(polities, texts, graph, "ar");
    expect(ar.almoravides).toMatchObject({
      summary: "المرابطون دولة.",
      url: "https://ar.wikipedia.org/wiki/x",
    });
    expect(ar.almoravides).not.toHaveProperty("lang");
    expect(ar.almoravides?.rulers[0]).toEqual(["يوسف بن تاشفين", 1061, 1106]);
  });

  it("sans article dans la langue du résumé, pas de lien", () => {
    const noLink = mapDetails(polities, [{ ...texts[0]!, wikipedia: {} }], graph, "en");
    expect(noLink.almoravides).not.toHaveProperty("url");
  });
});
