import { describe, expect, it } from "vitest";
import { hatchPattern, hijriRange, rulersAt } from "./polity-details";

describe("hijriRange", () => {
  it("couvre la période : première année du début, dernière de la fin", () => {
    expect(hijriRange(1056, 1147)).toEqual({ start: 447, end: 542 });
    expect(hijriRange(1962, null)).toEqual({ start: 1381, end: null });
    expect(hijriRange(500, 700)).toBeNull();
  });
});

describe("rulersAt", () => {
  const rulers: [string, number, number][] = [
    ["Abu Bakr", 1056, 1087],
    ["Youssef", 1061, 1106],
    ["Ali", 1106, 1143],
  ];

  it("souverains de l'année, le plus récent d'abord, bornes comprises", () => {
    expect(rulersAt(rulers, 1099)).toEqual([["Youssef", 1061, 1106]]);
    expect(rulersAt(rulers, 1070).map(([n]) => n)).toEqual(["Youssef", "Abu Bakr"]);
    expect(rulersAt(rulers, 1106).map(([n]) => n)).toEqual(["Ali", "Youssef"]);
    expect(rulersAt(rulers, 1070, 1).map(([n]) => n)).toEqual(["Youssef"]);
    expect(rulersAt(rulers, 1200)).toEqual([]);
  });
});

describe("hatchPattern", () => {
  it("traits diagonaux clairs, le reste transparent, motif raccordable", () => {
    const { width, height, data } = hatchPattern(4, 8);
    expect([width, height, data.length]).toEqual([8, 8, 8 * 8 * 4]);
    const alpha = (x: number, y: number) => data[(y * 8 + x) * 4 + 3];
    expect(alpha(0, 0)).toBe(150);
    expect(alpha(1, 3)).toBe(150);
    expect(alpha(1, 0)).toBe(0);
    // Raccord : la diagonale continue d'une tuile à l'autre (8 multiple de 4).
    expect(alpha(7, 1)).toBe(150);
  });

  it("dans l'autre sens pour les zones contestées", () => {
    const { data } = hatchPattern(4, 8, 170, true);
    const alpha = (x: number, y: number) => data[(y * 8 + x) * 4 + 3];
    expect(alpha(0, 0)).toBe(170);
    expect(alpha(1, 1)).toBe(170);
    expect(alpha(1, 3)).toBe(0);
  });
});
