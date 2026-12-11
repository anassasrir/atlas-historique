import { describe, expect, it } from "vitest";
import { ERAS, eraAt, eraBands, fraction, nextYear } from "./eras";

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

describe("fraction", () => {
  it("place une année sur la barre, bornée", () => {
    expect(fraction(610, 610, 2010)).toBe(0);
    expect(fraction(1310, 610, 2010)).toBe(0.5);
    expect(fraction(3000, 610, 2010)).toBe(1);
    expect(fraction(0, 610, 2010)).toBe(0);
    expect(fraction(700, 700, 700)).toBe(0);
  });
});

describe("eraBands", () => {
  it("découpe la barre sans trou, de 0 à 1", () => {
    const bands = eraBands(muslim, 610, 2026);
    expect(bands).toHaveLength(8);
    expect(bands[0]?.start).toBe(0);
    const last = bands.at(-1)!;
    expect(last.start + last.width).toBeCloseTo(1);
    for (let i = 1; i < bands.length; i++)
      expect(bands[i]?.start).toBeCloseTo(bands[i - 1]!.start + bands[i - 1]!.width);
  });

  it("ignore les ères hors de la période", () => {
    expect(eraBands(muslim, 1500, 1700).map((b) => b.era.id)).toEqual(["empires"]);
  });
});

describe("nextYear", () => {
  it("avance d'un an, s'arrête au bout", () => {
    expect(nextYear(1099, 2026)).toBe(1100);
    expect(nextYear(2026, 2026)).toBeNull();
  });
});
