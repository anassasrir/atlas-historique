import { describe, expect, it } from "vitest";
import { acceptable, mapImages, type ImageMedia } from "./images";

const thumb = (file: string) =>
  `https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/${file}/960px-${file}`;
const media = (wikidataId: string, kind: string, file: string, allowed = true): ImageMedia => ({
  wikidataId,
  kind,
  url: thumb(file),
  author: " Peintre ",
  license: "Public domain",
  sourceUrl: `https://commons.wikimedia.org/wiki/File:${file}`,
  allowed,
});

describe("acceptable", () => {
  it("photo ou tableau : oui ; carte, drapeau, image masquée : non", () => {
    expect(acceptable(media("Q1", "illustration", "Battle_of_Sagrajas.jpg"))).toBe(true);
    expect(acceptable(media("Q1", "illustration", "Battle_map.jpg"))).toBe(false);
    expect(acceptable(media("Q1", "illustration", "Plan.png"))).toBe(false);
    expect(acceptable(media("Q1", "portrait", "Portrait.jpg", false))).toBe(false);
  });

  it("calligraphie vectorielle acceptée, sauf nom sensible (décision 0005)", () => {
    expect(acceptable(media("Q1", "calligraphie", "Tughra_of_Mahmud_II.svg"))).toBe(true);
    expect(acceptable(media("Q1", "calligraphie", "Prophet_seal.svg"))).toBe(false);
  });

  it("sans page Commons, le nom vient de l'adresse de l'image", () => {
    const m = { ...media("Q1", "photo", "Koutoubia.jpg"), sourceUrl: undefined };
    expect(acceptable(m)).toBe(true);
  });
});

describe("mapImages", () => {
  const entities = [
    { kind: "figure", wikidataId: "Q1", slug: "ibn-khaldoun" },
    { kind: "figure", wikidataId: "Q2", slug: "soliman" },
    { kind: "event", wikidataId: "Q3", slug: "sagrajas" },
    { kind: "place", wikidataId: "Q4", slug: "marrakech" },
    { kind: "place", wikidataId: "Q5", slug: "non-publie" },
    { kind: "polity", wikidataId: "Q6", slug: "almoravides" },
    { kind: "figure", wikidataId: "Q7", slug: "sans-image" },
  ];
  const all = [
    media("Q1", "calligraphie", "Signature.svg"),
    media("Q1", "portrait", "Ibn_Khaldoun.jpg"),
    media("Q2", "calligraphie", "Tughra_of_Suleiman.svg"),
    media("Q3", "illustration", "Sagrajas_map.jpg"),
    media("Q4", "photo", "Marrakech.jpg"),
    media("Q5", "photo", "Autre.jpg"),
    media("Q6", "illustration", "Almoravides.jpg"),
  ];
  const keep = new Set(entities.map((e) => e.slug).filter((s) => s !== "non-publie"));
  const images = mapImages(entities, all, keep);

  it("portrait de préférence, sinon calligraphie ; vignette de 500 px et crédit court", () => {
    expect(images["ibn-khaldoun"]).toEqual([
      thumb("Ibn_Khaldoun.jpg").replace("960px-", "500px-"),
      "Peintre",
      "Public domain",
      "https://commons.wikimedia.org/wiki/File:Ibn_Khaldoun.jpg",
      "portrait",
    ]);
    expect(images.soliman?.[4]).toBe("calligraphie");
  });

  it("carte écartée, entité non publiée ou d'un autre type ignorée", () => {
    expect(images.marrakech?.[4]).toBe("photo");
    expect(Object.keys(images).sort()).toEqual(["ibn-khaldoun", "marrakech", "soliman"]);
  });
});
