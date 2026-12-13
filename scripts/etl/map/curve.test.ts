import { describe, expect, it } from "vitest";
import { legsOnLand, smoothLegs, smoothPath } from "./curve";

describe("smoothPath", () => {
  const path: [number, number][] = [
    [0, 0],
    [4, 4],
    [8, 0],
  ];

  it("passe par chaque point d'origine, dans l'ordre", () => {
    const smooth = smoothPath(path, 1);
    const at = path.map((p) => smooth.findIndex((q) => q[0] === p[0] && q[1] === p[1]));
    expect(at[0]).toBe(0);
    expect(at[2]).toBe(smooth.length - 1);
    expect(at[1]).toBeGreaterThan(0);
    expect(at[1]).toBeLessThan(smooth.length - 1);
  });

  it("courbe entre les points : quitte la droite, sans dépasser le sommet", () => {
    const smooth = smoothPath(path, 1);
    // Sur le premier tronçon (droite y = x), la spline s'écarte de la droite…
    const first = smooth.filter((p) => p[0] > 0.5 && p[0] < 3.5);
    expect(first.some((p) => Math.abs(p[1] - p[0]) > 0.05)).toBe(true);
    // … mais reste sous le sommet (pas de dépassement) et dans l'emprise des points.
    expect(Math.max(...smooth.map((p) => p[1]))).toBeLessThanOrEqual(4);
    expect(Math.min(...smooth.map((p) => p[0]))).toBeGreaterThanOrEqual(0);
  });

  it("densité selon la longueur, coordonnées au millième", () => {
    expect(smoothPath(path, 1).length).toBeGreaterThan(smoothPath(path, 3).length);
    for (const [x, y] of smoothPath(path, 0.7)) {
      expect(Math.round(x * 1000)).toBeCloseTo(x * 1000, 6);
      expect(Math.round(y * 1000)).toBeCloseTo(y * 1000, 6);
    }
  });

  it("deux points : tracé droit, inchangé", () => {
    expect(
      smoothPath([
        [1.23456, 2],
        [3, 4],
      ]),
    ).toEqual([
      [1.235, 2],
      [3, 4],
    ]);
  });

  it("points confondus : pas de division par zéro", () => {
    const smooth = smoothPath([
      [0, 0],
      [0, 0],
      [1, 1],
    ]);
    expect(smooth.every(([x, y]) => Number.isFinite(x) && Number.isFinite(y))).toBe(true);
  });
});

describe("smoothLegs", () => {
  it("un tableau de points par tronçon, que smoothPath relie par les points d'origine", () => {
    const path: [number, number][] = [
      [0, 0],
      [4, 4],
      [8, 0],
    ];
    const legs = smoothLegs(path, 1);
    expect(legs).toHaveLength(2);
    expect(smoothPath(path, 1)).toEqual([[0, 0], ...legs[0]!, [4, 4], ...legs[1]!, [8, 0]]);
  });

  it("deux points : un tronçon sans point intermédiaire", () => {
    expect(
      smoothLegs([
        [0, 0],
        [1, 1],
      ]),
    ).toEqual([[]]);
  });
});

describe("legsOnLand", () => {
  // Une « île » carrée de 2 à 4 en x, de -1 à 1 en y.
  const island = (x: number, y: number) => x > 2 && x < 4 && y > -1 && y < 1;

  it("signale le tronçon qui traverse la terre, en ligne droite et une fois lissé", () => {
    const found = legsOnLand(
      [
        [0, 3],
        [0, 0],
        [6, 0],
        [6, 3],
      ],
      island,
      0.2,
      0.5,
    );
    expect(found.map((f) => [f.leg, f.smoothed])).toEqual([
      [1, false],
      [1, true],
    ]);
    expect(island(...found[0]!.at)).toBe(true);
  });

  it("contourner l'île par un point en mer : plus rien", () => {
    expect(
      legsOnLand(
        [
          [0, 0],
          [3, 2],
          [6, 0],
        ],
        island,
        0.2,
        0.5,
      ),
    ).toEqual([]);
  });

  it("ignore la terre autour des escales (port au fond d'un estuaire)", () => {
    const coast = (x: number) => x < 0.3;
    expect(
      legsOnLand(
        [
          [0, 0],
          [3, 0],
        ],
        coast,
        0.5,
      ),
    ).toEqual([]);
  });
});
