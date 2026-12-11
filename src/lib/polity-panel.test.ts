import { describe, expect, it } from "vitest";
import { capitalsAt, reignSegments, yearPosition, type Capital } from "./polity-panel";

describe("reignSegments", () => {
  it("place les règnes sur la frise, rogne ceux qui débordent, garde les règnes courts visibles", () => {
    const segments = reignSegments(
      [
        ["Avant", 1000, 1010],
        ["Youssef", 1061, 1106],
        ["Ali", 1106, 1143],
        ["Bref", 1147, 1147],
        ["Débord", 1140, 1200],
      ],
      1040,
      1147,
    );
    expect(segments.map((s) => s.name)).toEqual(["Youssef", "Ali", "Bref", "Débord"]);
    expect(segments[0]!.start).toBeCloseTo((21 / 108) * 100);
    expect(segments[0]!.width).toBeCloseTo((46 / 108) * 100);
    expect(segments[2]!.width).toBeCloseTo(0.93, 1);
    expect(segments[3]!.from).toBe(1140);
    expect(segments[3]!.start + segments[3]!.width).toBeCloseTo(100);
  });

  it("une dynastie d'une seule année ne divise pas par zéro", () => {
    expect(reignSegments([["Seul", 1500, 1500]], 1500, 1500)[0]).toMatchObject({
      start: 0,
      width: 100,
    });
    expect(reignSegments([["Seul", 1500, 1500]], 1500, 1499)[0]!.width).toBe(100);
  });
});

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
