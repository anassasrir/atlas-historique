import { describe, expect, it } from "vitest";
import { normalizeForSearch, searchText } from "./normalize";

describe("normalizeForSearch", () => {
  it("retire les accents latins et met en minuscules", () => {
    expect(normalizeForSearch("Youssef ibn Tâchfîn")).toBe("youssef ibn tachfin");
    expect(normalizeForSearch("ÉMIRAT DE CORDOUE")).toBe("emirat de cordoue");
  });

  it("retire les voyelles brèves arabes et le tatwil", () => {
    expect(normalizeForSearch("يُوسُف بن تاشفين")).toBe("يوسف بن تاشفين");
    expect(normalizeForSearch("الخلـــافة")).toBe("الخلافه");
  });

  it("unifie alef, ya final et ta marbuta", () => {
    expect(normalizeForSearch("أحمد إبراهيم آدم")).toBe("احمد ابراهيم ادم");
    expect(normalizeForSearch("موسى")).toBe("موسي");
    expect(normalizeForSearch("الدولة المرابطية")).toBe("الدوله المرابطيه");
  });

  it("remplace la ponctuation par des espaces", () => {
    expect(normalizeForSearch("  Horde d'Or — (Jochi)  ")).toBe("horde d or jochi");
  });
});

describe("searchText", () => {
  it("assemble les noms normalisés sans doublons ni vides", () => {
    expect(searchText(["Almoravides", "almoravides", undefined, "", "الدولة المرابطية"])).toBe(
      "almoravides | الدوله المرابطيه",
    );
  });
});
