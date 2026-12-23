import { describe, expect, it } from "vitest";
import { THEMES } from "@/theme/themes";
import { ATLASES, REGION_ENTRIES, RELIGION_ENTRIES, findAtlas, maxYear, usesHijri } from "./config";

describe("atlas", () => {
  it("atlas actifs : mondial, monde musulman, Afrique, Europe, Asie, Amériques, mondes chrétien, bouddhiste, hindou et juif (plan 2026-12-22)", () => {
    expect(ATLASES.filter((a) => a.status === "active").map((a) => a.slug)).toEqual([
      "mondial",
      "musulman",
      "africain",
      "europeen",
      "asiatique",
      "ameriques",
      "chretien",
      "bouddhiste",
      "hindou",
      "juif",
    ]);
  });

  it("hégire : atlas mondial et musulman seulement", () => {
    expect(usesHijri("musulman")).toBe(true);
    expect(usesHijri("mondial")).toBe(true);
    expect(usesHijri("africain")).toBe(false);
    expect(usesHijri("europeen")).toBe(false);
    expect(usesHijri("ameriques")).toBe(false);
    expect(usesHijri("inconnu")).toBe(false);
  });

  it("slugs uniques, en minuscules sans accent (segments d'URL)", () => {
    const slugs = ATLASES.map((a) => a.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z]+$/);
  });

  it("chaque atlas a un thème défini et une année par défaut dans sa période", () => {
    for (const atlas of ATLASES) {
      expect(THEMES[atlas.theme]).toBeDefined();
      expect(atlas.defaultYear).toBeGreaterThanOrEqual(atlas.minYear);
    }
  });

  it("ordre du portail : mondial, musulman, africain, puis les autres", () => {
    expect(ATLASES.map((a) => a.slug)).toEqual([
      "mondial",
      "musulman",
      "africain",
      "europeen",
      "asiatique",
      "ameriques",
      "chretien",
      "bouddhiste",
      "hindou",
      "juif",
    ]);
  });

  it("emprise d'illustration valide (ouest < est, sud < nord, dans le globe)", () => {
    for (const { frame } of ATLASES) {
      const [west, south, east, north] = frame;
      expect(west).toBeLessThan(east);
      expect(south).toBeLessThan(north);
      expect(Math.min(west, east)).toBeGreaterThanOrEqual(-180);
      expect(Math.max(west, east)).toBeLessThanOrEqual(180);
      expect(Math.min(south, north)).toBeGreaterThanOrEqual(-90);
      expect(Math.max(south, north)).toBeLessThanOrEqual(90);
    }
  });

  it("monde africain : centré sur l'Afrique, sphère africaine", () => {
    const atlas = findAtlas("africain");
    expect(atlas?.spheres).toEqual(["african"]);
    expect(atlas?.frame).toEqual([-20, -36, 55, 38]);
  });

  it("monde musulman : 610 – aujourd'hui, double calendrier", () => {
    const atlas = findAtlas("musulman");
    expect(atlas?.minYear).toBe(610);
    expect(atlas?.calendars).toEqual(["gregorian", "hijri"]);
  });

  it("atlas inconnu : undefined", () => {
    expect(findAtlas("inconnu")).toBeUndefined();
  });

  it("dernière année = année en cours (UTC)", () => {
    expect(maxYear(new Date("2026-12-10T12:00:00Z"))).toBe(2026);
  });
});

describe("ordre du portail", () => {
  it("régions puis religions, du plus ancien au plus récent ; l'Océanie à venir en dernier", () => {
    expect(REGION_ENTRIES.map((e) => e.slug)).toEqual([
      "africain",
      "asiatique",
      "ameriques",
      "europeen",
      "oceanien",
    ]);
    expect(RELIGION_ENTRIES.map((e) => e.slug)).toEqual([
      "hindou",
      "juif",
      "bouddhiste",
      "chretien",
      "musulman",
    ]);
  });
});

describe("couleurs du portail", () => {
  it("survol : une couleur vive différente pour chaque atlas d'une même vue", () => {
    for (const entries of [REGION_ENTRIES, RELIGION_ENTRIES]) {
      const highlights = entries.map((e) => e.portal.colors.highlight);
      expect(new Set(highlights).size).toBe(highlights.length);
    }
  });
});
