import { describe, expect, it } from "vitest";
import { ERAS, eraAt, eraScale, nextYear } from "./eras";

const muslim = ERAS.musulman!;

describe("ERAS.musulman", () => {
  it("couvre 610 à aujourd'hui sans trou ni chevauchement", () => {
    expect(muslim[0]?.from).toBe(610);
    expect(muslim.at(-1)?.to).toBeNull();
    for (let i = 1; i < muslim.length; i++)
      expect(muslim[i]?.from).toBe((muslim[i - 1]?.to ?? 0) + 1);
  });
});

describe("eraAt", () => {
  it("trouve l'ère d'une année, bornes comprises", () => {
    expect(eraAt(muslim, 1099)?.id).toBe("sultanates");
    expect(eraAt(muslim, 750)?.id).toBe("abbasids");
    expect(eraAt(muslim, 749)?.id).toBe("umayyads");
    expect(eraAt(muslim, 2026)?.id).toBe("contemporary");
    expect(eraAt(muslim, 500)).toBeUndefined();
  });
});

describe("eraScale", () => {
  const scale = eraScale(muslim, 610, 2026);

  it("une largeur égale par ère, l'année proportionnelle dans son ère", () => {
    expect(scale.segments).toHaveLength(8);
    expect(scale.position(610)).toBe(0);
    expect(scale.position(661)).toBeCloseTo(1 / 8);
    expect(scale.position(750)).toBeCloseTo(2 / 8);
    expect(scale.position(1099)).toBeCloseTo(3 / 8 + 154 / 313 / 8);
    expect(scale.position(2026)).toBeLessThan(1);
    expect(scale.position(500)).toBe(0);
    expect(scale.position(3000)).toBe(scale.position(2026));
  });

  it("position → année, inverse de position à l'année près", () => {
    for (const year of [610, 632, 661, 750, 1099, 1258, 1453, 1924, 2026])
      expect(scale.yearAt(scale.position(year))).toBe(year);
    expect(scale.yearAt(-1)).toBe(610);
    expect(scale.yearAt(2)).toBe(2026);
  });

  it("ères hors de la période ignorées ; sans ère, une seule bande", () => {
    expect(eraScale(muslim, 1500, 1700).segments.map((s) => s.era.id)).toEqual(["empires"]);
    const flat = eraScale([], 1000, 1099);
    expect(flat.position(1050)).toBeCloseTo(0.5);
    expect(flat.yearAt(0.5)).toBe(1050);
  });
});

describe("nextYear", () => {
  it("avance d'un an, s'arrête au bout", () => {
    expect(nextYear(1099, 2026)).toBe(1100);
    expect(nextYear(-1, 2026)).toBe(1);
    expect(nextYear(2026, 2026)).toBeNull();
  });
});
