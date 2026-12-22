import { describe, expect, it } from "vitest";
import { centuryKey, isolateLtr, shortKey, yearLabel, yearText } from "./year-label";

describe("centuryKey", () => {
  it("siècle avant notre ère : phrase dédiée", () => {
    expect(centuryKey(-15)).toBe("timeline.centuryBce");
    expect(centuryKey(15)).toBe("timeline.century");
  });
});

describe("yearLabel", () => {
  it("1099, double calendrier : 492-493 H, XIe siècle, Ve siècle H.", () => {
    expect(yearLabel(1099, ["gregorian", "hijri"])).toEqual({
      key: "yearLine",
      values: { year: "1099", hijri: "492-493" },
      centuryValues: { roman: "XI", first: "no", n: 11 },
      hijriCenturyValues: { roman: "V", first: "no", n: 5 },
    });
    expect(yearLabel(622, ["gregorian", "hijri"]).hijriCenturyValues).toEqual({
      roman: "I",
      first: "yes",
      n: 1,
    });
  });

  it("avant l'Hégire : phrase dédiée, sans année hégirienne", () => {
    const label = yearLabel(610, ["gregorian", "hijri"]);
    expect(label.key).toBe("yearLineBeforeHijra");
    expect(label.values).toEqual({ year: "610" });
    expect(label.centuryValues.roman).toBe("VII");
  });

  it("avant notre ère : phrase dédiée, année et siècle sans signe", () => {
    expect(yearLabel(-1500, ["gregorian"])).toEqual({
      key: "yearLineBce",
      values: { year: "1500" },
      centuryValues: { roman: "XV", first: "no", n: 15 },
    });
    expect(yearLabel(-50, ["gregorian", "hijri"]).centuryValues).toEqual({
      roman: "I",
      first: "yes",
      n: 1,
    });
  });

  it("atlas au seul calendrier grégorien", () => {
    expect(yearLabel(1099, ["gregorian"]).key).toBe("yearLineGregorian");
  });

  it("Ier siècle : marque le premier siècle", () => {
    expect(yearLabel(50, ["gregorian"]).centuryValues).toEqual({ roman: "I", first: "yes", n: 1 });
  });
});

describe("isolateLtr", () => {
  it("entoure la valeur d'un isolat gauche-à-droite (LRI … PDI)", () => {
    expect(isolateLtr("492-493")).toBe("⁦492-493⁩");
  });
});

describe("yearText", () => {
  it("ajoute l'ère avant notre ère seulement", () => {
    expect(yearText(500, "fr")).toBe("500");
    expect(yearText(-100, "fr")).toBe("100 av. J.-C.");
    expect(yearText(-100, "en")).toBe("100 BC");
    expect(yearText(-100, "ar")).toBe("100 ق.م");
  });
});

describe("shortKey", () => {
  it("garde le calendrier de la ligne complète, sans les siècles", () => {
    expect(shortKey("yearLine")).toBe("yearShortHijri");
    expect(shortKey("yearLineBce")).toBe("yearShortBce");
    expect(shortKey("yearLineGregorian")).toBe("yearShort");
    expect(shortKey("yearLineBeforeHijra")).toBe("yearShort");
  });
});
