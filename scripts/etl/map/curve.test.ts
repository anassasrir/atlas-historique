import { describe, expect, it } from "vitest";
import { smoothPath } from "./curve";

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
