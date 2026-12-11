import { describe, expect, it } from "vitest";
import { isArtwork, pickIllustration, readPolityImages } from "./illustrations";

describe("isArtwork", () => {
  it("garde photos et reproductions, écarte cartes, drapeaux et formats de schéma", () => {
    expect(isArtwork("Gonbad Soltaniye.jpg")).toBe(true);
    expect(isArtwork("Catalan Atlas BNF Sheet 6 Western Sahara.jpg")).toBe(true);
    expect(isArtwork("Map of the Ghurid Empire in 1215.jpg")).toBe(false);
    expect(isArtwork("Flag map of Senegal.jpg")).toBe(false);
    expect(isArtwork("خريطة الدولة.jpg")).toBe(false);
    expect(isArtwork("Rise of Ottoman empire.png")).toBe(false);
    expect(isArtwork("Caliphate 740-ar.svg")).toBe(false);
  });

  it("décision 0005 : écarte tout fichier qui nomme le Prophète, même par prudence", () => {
    expect(isArtwork("Mi'raj miniature.jpg")).toBe(false);
    expect(isArtwork("Lodhi Garden - Muhammed Shah's Tomb.jpg")).toBe(false);
    expect(isArtwork("Prophet scene.jpg")).toBe(false);
  });

  it("catégories Commons : cartes, jeux vidéo, représentations du Prophète", () => {
    expect(isArtwork("Hamdanids 955 AD.jpg", ["Maps showing 10th-century history"])).toBe(false);
    expect(isArtwork("Sindh EU4.jpg", ["Europa Universalis IV"])).toBe(false);
    expect(isArtwork("Folio.jpg", ["Depictions of Muhammad"])).toBe(false);
    expect(isArtwork("Gonbad Soltaniye.jpg", ["Soltaniyeh Dome"])).toBe(true);
  });
});

describe("pickIllustration", () => {
  it("le choix à la main prime ; sinon le premier candidat acceptable", () => {
    expect(pickIllustration("Choix.png", ["Autre.jpg"])).toBe("Choix.png");
    expect(pickIllustration(undefined, [undefined, "Carte map.jpg", "Dome.jpg"])).toBe("Dome.jpg");
    expect(pickIllustration(undefined, ["Arms.jpg", "Dome.jpg"], new Set(["Arms.jpg"]))).toBe(
      "Dome.jpg",
    );
    expect(
      pickIllustration(
        undefined,
        ["Old.jpg", "Dome.jpg"],
        new Set(),
        new Map([["Old.jpg", ["Old maps"]]]),
      ),
    ).toBe("Dome.jpg");
    expect(pickIllustration(undefined, ["x.png"])).toBeUndefined();
  });
});

describe("readPolityImages", () => {
  it("lit slug et fichier, sans le préfixe File:, et refuse doublons et lignes incomplètes", () => {
    const map = readPolityImages(
      'slug,file,note\nalmoravides,File:Koubba.jpg,"qoubba, Marrakech"\n',
    );
    expect(map.get("almoravides")).toBe("Koubba.jpg");
    expect(() => readPolityImages("slug,file,note\na,,x\n")).toThrow(/ligne 2/);
    expect(() => readPolityImages("slug,file,note\na,f.jpg,\na,g.jpg,\n")).toThrow(/double/);
  });

  it("le fichier versionné se lit", async () => {
    const { readFileSync } = await import("node:fs");
    const map = readPolityImages(readFileSync("data/curated/polity-images.csv", "utf8"));
    expect(map.get("almoravides")).toMatch(/Koubba/);
  });
});
