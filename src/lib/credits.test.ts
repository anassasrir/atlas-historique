import { describe, expect, it } from "vitest";
import { atlasCredits, commonsFilePage } from "./credits";

describe("commonsFilePage", () => {
  it("retrouve la page du fichier depuis une vignette ou l'original", () => {
    expect(
      commonsFilePage(
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cd/Black_flag.svg/120px-Black_flag.svg.png",
      ),
    ).toBe("https://commons.wikimedia.org/wiki/File:Black_flag.svg");
    expect(commonsFilePage("https://upload.wikimedia.org/wikipedia/commons/6/69/Koubba.jpg")).toBe(
      "https://commons.wikimedia.org/wiki/File:Koubba.jpg",
    );
    expect(commonsFilePage("https://example.org/x.png")).toBeNull();
  });
});

describe("atlasCredits", () => {
  it("article, illustration et emblème par dynastie, dans l'ordre chronologique", () => {
    const credits = atlasCredits(
      {
        ottomans: {
          name: { en: "Ottoman Empire" },
          start: 1299,
          end: 1922,
          emblem: {
            src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ab/Flag.svg/120px-Flag.svg.png",
            author: "",
            license: "Public domain",
          },
        },
        almoravides: { name: { fr: "Almoravides" }, start: 1040, end: 1147 },
        maroc: {
          name: { fr: "Maroc" },
          start: 1956,
          end: null,
          emblem: { src: "https://example.org/x.png", author: "A", license: "CC0" },
        },
        inconnu: { name: {}, start: null, end: null },
        aucun: { name: {}, start: null, end: null },
        aghmat: { name: { en: "Aghmat" }, start: 1040, end: 1058 },
      },
      {
        almoravides: { url: "https://fr.wikipedia.org/wiki/Almoravides" },
        ottomans: { url: "u", lang: "en" },
      },
      { almoravides: { image: { author: "B", license: "CC BY-SA 4.0", page: "p" } } },
      "fr",
    );
    // Même début : ordre alphabétique ; sans date : à la fin.
    expect(credits.map((c) => c.slug)).toEqual([
      "aghmat",
      "almoravides",
      "ottomans",
      "maroc",
      "aucun",
      "inconnu",
    ]);
    expect(credits[1]).toEqual({
      slug: "almoravides",
      name: "Almoravides",
      start: 1040,
      end: 1147,
      text: { url: "https://fr.wikipedia.org/wiki/Almoravides", lang: "fr" },
      image: { author: "B", license: "CC BY-SA 4.0", page: "p" },
    });
    expect(credits[2]).toMatchObject({
      name: "Ottoman Empire",
      text: { lang: "en" },
      emblem: { page: "https://commons.wikimedia.org/wiki/File:Flag.svg", reconstructed: true },
    });
    expect(credits[3]!.emblem).toMatchObject({ page: null, reconstructed: false });
    expect(credits[5]!.name).toBe("inconnu");
  });
});
