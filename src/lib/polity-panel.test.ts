import { describe, expect, it } from "vitest";
import { battlesNear, capitalsAt, yearPosition, type Battle, type Capital } from "./polity-panel";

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

describe("battlesNear", () => {
  const battle = (name: string, year: number): Battle => [name, year, null, null, null];
  const battles = [battle("a", 1056), battle("b", 1086), battle("c", 1097), battle("d", 1108)];

  it("garde les plus proches de l'année, dans l'ordre chronologique", () => {
    expect(battlesNear(battles, 1099, 2).map(([name]) => name)).toEqual(["c", "d"]);
    expect(battlesNear(battles, 1000, 3).map(([name]) => name)).toEqual(["a", "b", "c"]);
    // À égale distance, la plus ancienne d'abord.
    expect(battlesNear(battles, 1071, 1).map(([name]) => name)).toEqual(["a"]);
    expect(battlesNear([], 1099, 3)).toEqual([]);
  });
});
