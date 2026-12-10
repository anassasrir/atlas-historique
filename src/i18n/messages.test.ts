import { describe, expect, it } from "vitest";
import ar from "../../messages/ar.json";
import en from "../../messages/en.json";
import fr from "../../messages/fr.json";
import { direction, LOCALES } from "./routing";

/** Chemins de toutes les clés feuilles : « portal.heading », « atlases.musulman.name »… */
function keys(node: unknown, prefix = ""): string[] {
  if (typeof node !== "object" || node === null) return [prefix];
  return Object.entries(node).flatMap(([key, value]) =>
    keys(value, prefix ? `${prefix}.${key}` : key),
  );
}

describe("messages", () => {
  const reference = keys(fr).sort();

  it.each([
    ["en", en],
    ["ar", ar],
  ] as const)("%s a exactement les mêmes clés que fr", (_, messages) => {
    expect(keys(messages).sort()).toEqual(reference);
  });

  it.each([
    ["fr", fr],
    ["en", en],
    ["ar", ar],
  ] as const)("%s : aucun libellé vide", (_, messages) => {
    const empty = keys(messages).filter((path) => {
      const value = path
        .split(".")
        .reduce<unknown>((node, key) => (node as Record<string, unknown>)[key], messages);
      return typeof value !== "string" || value.trim() === "";
    });
    expect(empty).toEqual([]);
  });
});

describe("direction", () => {
  it("arabe de droite à gauche, les autres de gauche à droite", () => {
    expect(LOCALES.map(direction)).toEqual(["ltr", "ltr", "rtl"]);
  });
});
