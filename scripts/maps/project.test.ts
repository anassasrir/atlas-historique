import { describe, expect, it } from "vitest";
import { graticulePath, linePath, projection, ringIntersects, ringPath, thin } from "./project";

describe("projection", () => {
  it("monde : coins de l'emprise aux coins de l'image", () => {
    const p = projection([-180, -60, 180, 60], 720);
    expect(p.project(-180, 60)).toEqual([0, 0]);
    const [x, y] = p.project(180, -60);
    expect(x).toBeCloseTo(720, 6);
    expect(y).toBeCloseTo(p.height, 0);
  });

  it("région : la hauteur suit le rapport corrigé par la latitude", () => {
    const p = projection([0, 40, 20, 60], 400);
    // cos(50°) ≈ 0,643 : 20° de longitude valent 12,9° de latitude.
    expect(p.height).toBe(Math.round((400 * 20) / (20 * Math.cos((50 * Math.PI) / 180))));
  });
});

describe("ringIntersects", () => {
  const africa = [-20, -36, 55, 38] as const;
  it("garde un anneau dans l'emprise, écarte un anneau lointain", () => {
    expect(
      ringIntersects(
        [
          [0, 0],
          [10, 0],
          [10, 10],
          [0, 0],
        ],
        africa,
      ),
    ).toBe(true);
    expect(
      ringIntersects(
        [
          [100, 40],
          [110, 40],
          [110, 50],
          [100, 40],
        ],
        africa,
      ),
    ).toBe(false);
  });
});

describe("thin", () => {
  it("retire les points trop proches et garde les extrémités", () => {
    const line = [
      [0, 0],
      [0.1, 0],
      [5, 0],
      [5.1, 0],
    ];
    // 10 pixels par degré : 0,1° vaut 1 pixel.
    expect(thin(line, projection([0, -5, 10, 5], 100), 2)).toEqual([
      [0, 0],
      [5, 0],
      [5.1, 0],
    ]);
  });
});

describe("linePath", () => {
  const p = projection([0, -5, 10, 5], 100);
  it("trace une ligne ouverte, sans doublons", () => {
    expect(
      linePath(
        [
          [0, 5],
          [0, 5],
          [10, -5],
        ],
        p,
      ),
    ).toBe("M0,0L100,100");
  });

  it("ignore une ligne réduite à un point", () => {
    expect(
      linePath(
        [
          [1, 1],
          [1, 1],
        ],
        p,
      ),
    ).toBe("");
  });
});

describe("ringPath", () => {
  // Emprise centrée sur l'équateur : cos(0) = 1, valeurs exactes.
  const p = projection([0, -5, 10, 5], 100);
  it("chemin fermé, arrondi au dixième", () => {
    expect(
      ringPath(
        [
          [0, 5],
          [10, 5],
          [10, -5],
          [0, 5],
        ],
        p,
      ),
    ).toBe("M0,0L100,0L100,100L0,0Z");
  });
  it("anneau dégénéré après arrondi : chemin vide", () => {
    expect(
      ringPath(
        [
          [0, 0],
          [0.0001, 0],
          [0, 0],
        ],
        p,
      ),
    ).toBe("");
  });
});

describe("graticulePath", () => {
  it("une ligne par méridien et par parallèle", () => {
    const p = projection([0, 0, 20, 20], 100);
    expect(graticulePath([0, 0, 20, 20], p, 10).match(/M/g)).toHaveLength(6);
  });
});
