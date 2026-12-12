import { describe, expect, it } from "vitest";
import {
  battlesNear,
  capitalsAt,
  figuresNear,
  lifeDistance,
  yearPosition,
  type Battle,
  type Capital,
  type PanelFigure,
} from "./polity-panel";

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

describe("figuresNear et lifeDistance", () => {
  const figure = (name: string, born: number | null, died: number | null): PanelFigure => [
    name,
    born,
    died,
    null,
    null,
    null,
  ];
  // Ordre du fichier : du plus au moins connu.
  const figures = [
    figure("connu", 1100, 1150),
    figure("vivant", 1120, 1180),
    figure("aussi", 1125, 1170),
    figure("mort seul", null, 1130),
    figure("né seul", 1200, null),
  ];

  it("écart à la vie, nul quand le personnage est vivant", () => {
    expect(lifeDistance(figures[0]!, 1120)).toBe(0);
    expect(lifeDistance(figures[0]!, 1090)).toBe(10);
    expect(lifeDistance(figures[0]!, 1160)).toBe(10);
    expect(lifeDistance(figures[3]!, 1130)).toBe(0);
    expect(lifeDistance(figures[4]!, 1190)).toBe(10);
    expect(lifeDistance(figure("?", null, null), 1190)).toBe(0);
  });

  it("vivants d'abord, puis les plus connus, remis dans l'ordre chronologique", () => {
    expect(figuresNear(figures, 1160, 2).map((f) => f[0])).toEqual(["vivant", "aussi"]);
    expect(figuresNear(figures, 1128, 4).map((f) => f[0])).toEqual([
      "connu",
      "vivant",
      "aussi",
      "mort seul",
    ]);
    expect(
      figuresNear([figure("?", null, null), figure("b", 5, 6)], 1, 2).map((f) => f[0]),
    ).toEqual(["?", "b"]);
  });
});
