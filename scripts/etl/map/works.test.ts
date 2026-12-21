import { describe, expect, it } from "vitest";
import { mapWorks, markCulture, workThumb, type BuiltWork } from "./works";

const work = (over: Partial<BuiltWork>): BuiltWork => ({
  wikidataId: "Q1",
  kind: "film",
  polity: "colombie",
  name: { fr: "film" },
  year: 1990,
  authors: [],
  prize: null,
  unesco: false,
  languages: 5,
  wikipedia: {},
  image: null,
  ...over,
});
const polities = new Set(["colombie"]);

describe("mapWorks", () => {
  it("publie titre, auteurs liés à leur fiche, critère, article et image libre", () => {
    const works = [
      work({
        authors: [
          { wikidataId: "Q10", name: { fr: "Autrice" } },
          { wikidataId: "Q11", name: {} },
        ],
        prize: "palme-dor",
        unesco: true,
        wikipedia: { en: "A film" },
        image: {
          file: "Poster.jpg",
          url: "https://upload.wikimedia.org/a/800px-Poster.jpg",
          descriptionUrl: "https://commons.wikimedia.org/wiki/File:Poster.jpg",
          license: "Public domain",
          licenseUrl: null,
          author: null,
        },
      }),
    ];
    expect(mapWorks(works, polities, new Map([["Q10", "autrice"]]), "fr").colombie).toEqual([
      {
        id: "Q1",
        kind: "film",
        name: "Film",
        year: 1990,
        authors: [{ name: "Autrice", figure: "autrice" }],
        prize: "palme-dor",
        unesco: true,
        languages: 5,
        url: "https://en.wikipedia.org/wiki/A_film",
        image: [
          "https://upload.wikimedia.org/a/250px-Poster.jpg",
          "",
          "Public domain",
          "https://commons.wikimedia.org/wiki/File:Poster.jpg",
        ],
      },
    ]);
  });

  it("trie par type puis par année, les genres sans année d'abord", () => {
    const works = [
      work({ wikidataId: "Q4", kind: "musique", year: 1980 }),
      work({ wikidataId: "Q3", kind: "musique", year: null, languages: 2 }),
      work({ wikidataId: "Q5", kind: "musique", year: null, languages: 9 }),
      work({ wikidataId: "Q2", year: 2000 }),
      work({ wikidataId: "Q1", year: 1950 }),
    ];
    const list = mapWorks(works, polities, new Map(), "fr").colombie!;
    expect(list.map((w) => w.id)).toEqual(["Q1", "Q2", "Q5", "Q3", "Q4"]);
  });

  it("pas d'arabe hors de la page arabe, ni de pays absent de l'atlas", () => {
    const arabic = work({ name: { ar: "فيلم" } });
    expect(mapWorks([arabic], polities, new Map(), "fr")).toEqual({});
    expect(mapWorks([arabic], polities, new Map(), "ar").colombie![0]!.name).toBe("فيلم");
    expect(mapWorks([work({ polity: "japon" })], polities, new Map(), "fr")).toEqual({});
  });
});

describe("markCulture", () => {
  it("marque les pays qui ont des œuvres", () => {
    expect(markCulture({ colombie: { a: 1 }, incas: { a: 2 } }, [work({})])).toEqual({
      colombie: { a: 1, culture: true },
      incas: { a: 2 },
    });
  });
});

describe("workThumb", () => {
  it("redimensionne une vignette et construit celle d'un fichier d'origine", () => {
    const base = "https://upload.wikimedia.org/wikipedia/commons";
    expect(workThumb(`${base}/thumb/8/8f/A.jpg/960px-A.jpg`)).toBe(
      `${base}/thumb/8/8f/A.jpg/250px-A.jpg`,
    );
    expect(workThumb(`${base}/8/8f/A.jpg`)).toBe(`${base}/thumb/8/8f/A.jpg/250px-A.jpg`);
  });
});
