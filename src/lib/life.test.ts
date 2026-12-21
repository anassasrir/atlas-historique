import { describe, expect, it } from "vitest";
import { AGE_MAX, isLiving, lifeText } from "./life";

describe("isLiving", () => {
  it("est vrai sans mort connue pour une naissance récente", () => {
    expect(isLiving([1977, null], 2026)).toBe(true);
    expect(isLiving([2026 - AGE_MAX, null], 2026)).toBe(true);
  });
  it("est faux pour une naissance ancienne, une mort connue ou sans naissance", () => {
    expect(isLiving([2026 - AGE_MAX - 1, null], 2026)).toBe(false);
    expect(isLiving([1940, 2022], 2026)).toBe(false);
    expect(isLiving([null, null], 2026)).toBe(false);
  });
});

describe("lifeText", () => {
  it("écrit les deux dates, une vie en cours ou une date inconnue", () => {
    expect(lifeText([1899, 1986])).toBe("1899 – 1986");
    expect(lifeText([1977, null])).toBe("1977 –");
    expect(lifeText([1210, null])).toBe("1210 – ?");
    expect(lifeText([null, 1210])).toBe("? – 1210");
  });
  it("suit le format et le mot donnés", () => {
    expect(lifeText([622, null], (y) => `${y} (H)`, "inconnue")).toBe("622 (H) – inconnue");
  });
});
