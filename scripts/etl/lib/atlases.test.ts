import { describe, expect, it } from "vitest";
import { ATLASES, type Atlas } from "../../../src/atlases/config";
import { etlAtlases, inAtlas, pipelineMinYear, inRegion } from "./atlases";

describe("atlas du pipeline", () => {
  it("atlas construits : ceux qui ne sont pas « bientôt disponibles »", () => {
    const built = etlAtlases().map((a) => a.atlas.slug);
    expect(built).toEqual(ATLASES.filter((a) => a.status !== "coming_soon").map((a) => a.slug));
    expect(built).toContain("musulman");
  });

  it("atlas sans réglages du pipeline : erreur", () => {
    const fake = { slug: "inconnu", status: "active" } as unknown as Atlas;
    expect(() => etlAtlases([fake])).toThrow("réglages");
  });

  it("atlas mondial : monde entier, formes entières, coordonnées au centième", () => {
    const world = { ...ATLASES.find((a) => a.slug === "mondial")!, status: "active" } as Atlas;
    const [built] = etlAtlases([world]);
    expect(built?.clip).toEqual([-180, -60, 180, 84]);
    expect(built?.clipTerritories).toBe(false);
    expect(built?.precision).toBe(2);
  });

  it("première année : la plus ancienne des atlas construits", () => {
    const at = (minYear: number) => ({ atlas: { minYear } }) as never;
    expect(pipelineMinYear([at(610), at(476)])).toBe(476);
    expect(() => pipelineMinYear([])).toThrow("Aucun");
  });

  it("sphères : une commune suffit ; atlas mondial (sans sphère) : tout", () => {
    const eu = { spheres: ["european"] } as unknown as Atlas;
    expect(inAtlas(["muslim", "european"], eu)).toBe(true);
    expect(inAtlas(["muslim"], eu)).toBe(false);
    expect(inAtlas([], eu)).toBe(false);
    expect(inAtlas(["asian"], { spheres: [] } as unknown as Atlas)).toBe(true);
  });
});

describe("inRegion", () => {
  it("cadre de l'atlas africain : le Caire et Gaza oui, Megiddo, Marathon et Almería non", () => {
    const africa = etlAtlases().find((a) => a.atlas.slug === "africain")!;
    const at = (lon: number, lat: number) => inRegion([lon, lat], africa.clip, africa.outside);
    expect(at(31.2, 30)).toBe(true);
    expect(at(34.4, 31.5)).toBe(true);
    expect(at(10.2, 36.8)).toBe(true);
    expect(at(35.2, 32.6)).toBe(false);
    expect(at(23.9, 38.1)).toBe(false);
    expect(at(-2.4, 36.8)).toBe(false);
  });

  it("cadre de l'atlas africain : la mer Rouge sépare l'Afrique de l'Arabie", () => {
    const africa = etlAtlases().find((a) => a.atlas.slug === "africain")!;
    const at = (lon: number, lat: number) => inRegion([lon, lat], africa.clip, africa.outside);
    // Aksoum, Massaoua, Assab, Souakin, Halaib, Quseir.
    for (const [lon, lat] of [
      [38.72, 14.13],
      [39.45, 15.6],
      [42.74, 13],
      [37.33, 19.1],
      [36.6, 22.2],
      [34.3, 26.1],
    ])
      expect(at(lon!, lat!)).toBe(true);
    // Moka, Hodeïda, Aden, Djeddah, Médine, Yanbu, al-Wajh.
    for (const [lon, lat] of [
      [43.25, 13.3],
      [42.95, 14.8],
      [45.03, 12.8],
      [39.17, 21.5],
      [39.6, 24.5],
      [38.06, 24.09],
      [36.45, 26.2],
    ])
      expect(at(lon!, lat!)).toBe(false);
  });

  it("cadre de l'atlas asiatique : Jérusalem, La Mecque, Ankara, Tokyo et la Sibérie oui, Le Caire, Athènes, Kiev et Arkhangelsk non", () => {
    const asia = etlAtlases().find((a) => a.atlas.slug === "asiatique")!;
    const at = (lon: number, lat: number) => inRegion([lon, lat], asia.clip, asia.outside);
    // Jérusalem, La Mecque, Aden, Ankara, Istanbul, Tbilissi, Astrakhan, Samarcande, Delhi, Tokyo,
    // Jakarta ; Iakoutsk, Norilsk, Anadyr et Petropavlovsk-Kamtchatski (Sibérie, ajoutée en v1.13).
    for (const [lon, lat] of [
      [129.7, 62.03],
      [88.2, 69.35],
      [177.5, 64.73],
      [158.65, 53.02],
      [35.2, 31.8],
      [39.8, 21.4],
      [45.03, 12.8],
      [32.9, 39.9],
      [28.98, 41.01],
      [44.8, 41.7],
      [48, 46.3],
      [67, 39.6],
      [77.2, 28.6],
      [139.7, 35.7],
      [106.8, -6.2],
    ])
      expect(at(lon!, lat!)).toBe(true);
    // Le Caire, Aksoum, Mogadiscio, Athènes, Héraklion, Edirne, Kiev, Moscou.
    for (const [lon, lat] of [
      [31.2, 30],
      [38.72, 14.13],
      [45.3, 2],
      [23.7, 38],
      [25.1, 35.3],
      [26.5, 41.7],
      [30.5, 50.4],
      [37.6, 55.75],
      // Arkhangelsk : Russie d'Europe, même au nord de 62° N.
      [40.5, 64.55],
    ])
      expect(at(lon!, lat!)).toBe(false);
  });

  it("sans rectangle exclu : le cadre seul", () => {
    expect(inRegion([5, 5], [0, 0, 10, 10])).toBe(true);
    expect(inRegion([11, 5], [0, 0, 10, 10])).toBe(false);
  });
});
