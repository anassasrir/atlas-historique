import { describe, expect, it } from "vitest";
import { capitalsAt, yearPosition, type Capital } from "./polity-panel";

describe("yearPosition et capitalsAt", () => {
  it("position bornée à la frise", () => {
    expect(yearPosition(1040, 1040, 1139)).toBeCloseTo(0.5);
    expect(yearPosition(900, 1040, 1139)).toBe(0);
    expect(yearPosition(1500, 1040, 1139)).toBe(100);
  });

  it("capitales de l'année ; sans dates, toujours", () => {
    const capitals: Capital[] = [
      ["Azougui", null, null],
      ["Aghmat", 1058, 1070],
      ["Marrakech", 1070, 1147],
    ];
    expect(capitalsAt(capitals, 1099).map(([n]) => n)).toEqual(["Azougui", "Marrakech"]);
    expect(capitalsAt(capitals, 1060).map(([n]) => n)).toEqual(["Azougui", "Aghmat"]);
  });
});
