import { describe, expect, it } from "vitest";
import {
  century,
  clampYear,
  hijriLabel,
  hijriYearOfJdn,
  hijriYears,
  julianDayNumber,
  toRoman,
} from "./calendar";

describe("julianDayNumber", () => {
  it("date julienne : Hégire, 16 juillet 622", () => {
    expect(julianDayNumber(622, 7, 16)).toBe(1948440);
  });

  it("date grégorienne : 1er janvier 2000", () => {
    expect(julianDayNumber(2000, 1, 1)).toBe(2451545);
  });

  it("bascule julien → grégorien en 1583", () => {
    expect(julianDayNumber(1583, 1, 1) - julianDayNumber(1582, 12, 31)).toBe(-9);
  });
});

describe("hijriYearOfJdn", () => {
  it("premier jour de l'Hégire = année 1", () => {
    expect(hijriYearOfJdn(1948440)).toBe(1);
  });

  it("veille de l'Hégire = année 0", () => {
    expect(hijriYearOfJdn(1948439)).toBe(0);
  });
});

describe("hijriYears / hijriLabel", () => {
  it.each([
    [1099, "492-493"], // maquette : prise de Jérusalem
    [1453, "856-857"], // chute de Constantinople
    [1492, "897-898"], // chute de Grenade
    [1924, "1342-1343"], // abolition du califat
    [2024, "1445-1446"],
  ])("%i → %s H", (year, label) => {
    expect(hijriLabel(year)).toBe(label);
  });

  it("622 : seule l'année 1 (l'Hégire commence en juillet)", () => {
    expect(hijriYears(622)).toEqual([1, 1]);
    expect(hijriLabel(622)).toBe("1");
  });

  it("avant l'Hégire : null", () => {
    expect(hijriYears(610)).toBeNull();
    expect(hijriLabel(621)).toBeNull();
  });
});

describe("century", () => {
  it.each([
    [1, 1],
    [100, 1],
    [101, 2],
    [1099, 11],
    [1100, 11],
    [2024, 21],
    [-1, -1],
    [-323, -4],
  ])("%i → %i", (year, expected) => {
    expect(century(year)).toBe(expected);
  });

  it("refuse l'année 0", () => {
    expect(() => century(0)).toThrow(RangeError);
  });
});

describe("toRoman", () => {
  it.each([
    [1, "I"],
    [4, "IV"],
    [7, "VII"],
    [11, "XI"],
    [14, "XIV"],
    [19, "XIX"],
    [21, "XXI"],
  ])("%i → %s", (n, roman) => {
    expect(toRoman(n)).toBe(roman);
  });

  it("refuse 0 et les décimaux", () => {
    expect(() => toRoman(0)).toThrow(RangeError);
    expect(() => toRoman(1.5)).toThrow(RangeError);
  });
});

describe("clampYear", () => {
  it("lit une chaîne de requête", () => {
    expect(clampYear("1099", 610, 2026, 1099)).toBe(1099);
  });

  it("borne aux limites de l'atlas", () => {
    expect(clampYear("300", 610, 2026, 1099)).toBe(610);
    expect(clampYear(3000, 610, 2026, 1099)).toBe(2026);
  });

  it("valeur illisible → valeur par défaut", () => {
    expect(clampYear("abc", 610, 2026, 1099)).toBe(1099);
    expect(clampYear(undefined, 610, 2026, 1099)).toBe(1099);
  });

  it("saute l'année 0 dans le sens du déplacement", () => {
    expect(clampYear(0, -3000, 2026, -1)).toBe(1);
    expect(clampYear(0, -3000, 2026, 1)).toBe(-1);
    expect(clampYear("0", -3000, 2026, 1324)).toBe(-1);
  });
});
