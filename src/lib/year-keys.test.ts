import { describe, expect, it } from "vitest";
import { drivesTimeline, yearStep } from "./year-keys";

/** Élément factice : `closest` répond pour les sélecteurs qui contiennent `match`. */
const el = (...matches: string[]) => ({
  closest: (selector: string) =>
    matches.some((m) => selector.includes(m)) ? ({} as Element) : null,
});

describe("yearStep", () => {
  it("flèches ±1 an et Page ±10 ans, dans le sens de lecture", () => {
    expect(yearStep("ArrowRight", false)).toBe(1);
    expect(yearStep("ArrowLeft", false)).toBe(-1);
    expect(yearStep("ArrowUp", false)).toBe(1);
    expect(yearStep("ArrowDown", false)).toBe(-1);
    expect(yearStep("PageUp", false)).toBe(10);
    expect(yearStep("PageDown", false)).toBe(-10);
  });

  it("en arabe, la flèche gauche avance", () => {
    expect(yearStep("ArrowLeft", true)).toBe(1);
    expect(yearStep("ArrowRight", true)).toBe(-1);
  });

  it("autres touches : rien", () => {
    expect(yearStep("Home", false)).toBeNull();
    expect(yearStep("a", false)).toBeNull();
  });
});

describe("drivesTimeline", () => {
  it("page, bouton ou fiche : la frise", () => {
    expect(drivesTimeline(null)).toBe(true);
    expect(drivesTimeline(el())).toBe(true);
  });

  it("champ, curseur ou carte au clavier : les flèches leur restent", () => {
    expect(drivesTimeline(el("input"))).toBe(false);
    expect(drivesTimeline(el('[role="slider"]'))).toBe(false);
    expect(drivesTimeline(el("canvas"))).toBe(false);
    expect(drivesTimeline(el("[data-own-keys]"))).toBe(false);
  });

  it("curseur des règnes : rendu à la frise", () => {
    expect(drivesTimeline(el("input", "[data-year-keys]"))).toBe(true);
  });
});
