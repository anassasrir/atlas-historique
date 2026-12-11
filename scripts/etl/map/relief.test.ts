import { describe, expect, it } from "vitest";
import {
  LIGHT_MAX,
  mercatorLat,
  RELIEF_FLAT,
  reliefPixel,
  reliefTile,
  SHADE_MAX,
  TILE_SIZE,
} from "./relief";

describe("reliefPixel", () => {
  it("transparent sur le plat, noir dans l'ombre, blanc sur les versants éclairés", () => {
    expect(reliefPixel(RELIEF_FLAT)).toEqual([0, 0, 0, 0]);
    expect(reliefPixel(RELIEF_FLAT + 2)).toEqual([0, 0, 0, 0]);
    expect(reliefPixel(0)).toEqual([0, 0, 0, SHADE_MAX]);
    expect(reliefPixel(255)).toEqual([255, 255, 255, LIGHT_MAX]);
    expect(reliefPixel(103)[3]).toBe(Math.round(SHADE_MAX / 2));
  });
});

describe("mercatorLat", () => {
  it("équateur au milieu, environ 85° aux bords", () => {
    expect(mercatorLat(0.5)).toBeCloseTo(0);
    expect(mercatorLat(0)).toBeCloseTo(85.0511, 3);
    expect(mercatorLat(1)).toBeCloseTo(-85.0511, 3);
  });
});

describe("reliefTile", () => {
  // Monde au zoom 0 : 256 × 128 px, plat sauf une montagne (ombre) sur l'hémisphère est.
  const width = TILE_SIZE;
  const height = TILE_SIZE / 2;
  const flat = () => new Uint8Array(width * height).fill(RELIEF_FLAT);

  it("null pour une tuile entièrement plate (mer)", () => {
    expect(reliefTile(flat(), width, height, 0, 0, 0)).toBeNull();
  });

  it("ombre placée à la bonne longitude, à l'équateur", () => {
    const relief = flat();
    // Colonne 192 (90° E), lignes autour de l'équateur.
    for (let row = 60; row < 68; row++) relief[row * width + 192] = 0;
    const tile = reliefTile(relief, width, height, 0, 0, 0)!;
    const alpha = (row: number, col: number) => tile[(row * TILE_SIZE + col) * 4 + 3];
    expect(alpha(128, 192)).toBe(SHADE_MAX);
    expect(alpha(128, 64)).toBe(0);
    // Pôles hors de l'ombre.
    expect(alpha(0, 192)).toBe(0);
  });

  it("tuile d'un zoom supérieur : quart nord-ouest du monde", () => {
    const relief = flat();
    // Ombre vers 85° N (le Mercator s’arrête là), à la longitude −180°.
    for (let row = 2; row < 6; row++) relief[row * width] = 0;
    const tile = reliefTile(relief, width, height, 1, 0, 0)!;
    expect(tile[3]).toBe(SHADE_MAX);
    expect(reliefTile(flat(), width, height, 1, 1, 1)).toBeNull();
  });
});
