import { describe, expect, it } from "vitest";
import { THEMES } from "@/theme/themes";
import { ATLASES, findAtlas, maxYear } from "./config";

describe("atlas", () => {
  it("V1 : seul l'atlas du monde musulman est actif", () => {
    expect(ATLASES.filter((a) => a.status === "active").map((a) => a.slug)).toEqual(["musulman"]);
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
