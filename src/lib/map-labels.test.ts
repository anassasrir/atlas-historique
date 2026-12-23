import { describe, expect, it } from "vitest";
import {
  MIN_RADIUS,
  labelSize,
  placeLabels,
  projectPoint,
  pxPerDegree,
  textWidth,
  type LabelCandidate,
} from "./map-labels";

const label = (key: string, x: number, radius: number, priority = radius): LabelCandidate => ({
  key,
  x,
  y: 100,
  lines: [key],
  radius,
  priority,
  kind: "polity",
});

describe("échelle et tailles", () => {
  it("pixels par degré, taille bornée, largeur proportionnelle", () => {
    expect(pxPerDegree(0)).toBeCloseTo(512 / 360);
    expect(pxPerDegree(3)).toBeCloseTo(pxPerDegree(2) * 2);
    expect(labelSize(8, "polity")).toBe(10);
    expect(labelSize(48, "polity")).toBe(12);
    expect(labelSize(400, "polity")).toBe(18);
    expect(labelSize(0, "point")).toBe(11);
    expect(labelSize(0, "zone")).toBe(11);
    expect(labelSize(0, "sea")).toBe(12);
    expect(textWidth("ABCD", 10)).toBeCloseTo(27.2);
  });
});

describe("placeLabels", () => {
  it("écrit les noms qui tiennent, sans chevauchement, les grands d'abord", () => {
    const placed = placeLabels(
      [
        label("PETIT", 300, MIN_RADIUS - 1),
        label("SERRE", 300, 20),
        label("GRAND", 100, 80),
        label("VOISIN", 110, 40),
        label("DEHORS", 990, 80),
        { ...label("MER MÉDITERRANÉE", 600, 0, 1), kind: "sea" },
      ],
      1000,
      400,
    );
    expect(placed.map((p) => p.key)).toEqual(["GRAND", "SERRE", "MER MÉDITERRANÉE"]);
    expect(placed[0]?.size).toBe(18);
  });

  it("le nom d'une zone reconstituée s'écrit sans territoire inscrit", () => {
    const placed = placeLabels([{ ...label("Samis", 200, 0, 1), kind: "zone" }], 400, 400);
    expect(placed.map((p) => p.key)).toEqual(["Samis"]);
  });

  it("une même clé à plusieurs places : la première qui tient, une seule fois", () => {
    const zone = (x: number, priority: number): LabelCandidate => ({
      ...label("Maghraouas", x, 0, priority),
      kind: "zone",
    });
    // Centre sous la frise (obstacle), puis siège libre, puis autre siège libre.
    const placed = placeLabels([zone(100, 3), zone(250, 2), zone(350, 1)], 400, 400, [
      [50, 50, 150, 150],
    ]);
    expect(placed.map((p) => p.x)).toEqual([250]);
  });

  it("un nom sur deux lignes compte sa seconde ligne", () => {
    const [placed] = placeLabels(
      [{ ...label("ALMORAVIDES", 200, 100), lines: ["ALMORAVIDES", "المرابطون"] }],
      400,
      400,
    );
    expect(placed?.lines).toHaveLength(2);
  });

  it("aucun nom sous un encart posé sur la carte (légende)", () => {
    const candidates = [label("GRAND", 100, 80), label("AUTRE", 600, 80)];
    expect(placeLabels(candidates, 1000, 400, [[0, 0, 200, 300]]).map((p) => p.key)).toEqual([
      "AUTRE",
    ]);
  });

  it("un nom trop long pour son territoire n'est pas écrit", () => {
    expect(placeLabels([label("UN NOM BEAUCOUP TROP LONG", 300, 13)], 1000, 400)).toEqual([]);
  });
});

describe("projectPoint", () => {
  const camera = { zoom: 3, center: [30, 30] as [number, number], width: 800, height: 600 };

  it("le centre au milieu de l'écran, l'est à droite, le nord en haut", () => {
    expect(projectPoint([30, 30], camera)).toEqual({ x: 400, y: 300 });
    const east = projectPoint([31, 30], camera);
    expect(east.x).toBeCloseTo(400 + pxPerDegree(3));
    expect(east.y).toBeCloseTo(300);
    expect(projectPoint([30, 40], camera).y).toBeLessThan(300);
    expect(projectPoint([30, 89], camera).y).toBe(projectPoint([30, 85.0511], camera).y);
  });
});
