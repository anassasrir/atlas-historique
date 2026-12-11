import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { readCuratedPolities } from "../polities";
import { markBeyondEnd, readLatePhases } from "./beyond-end";
import type { Territory } from "./cliopatria";

const shape = (slug: string, from: number, to: number): Territory => ({
  type: "Feature",
  properties: { slug, from, to, control: "direct", overlord: null, overlordName: null, ref: slug },
  geometry: { type: "Polygon", coordinates: [] },
});

describe("markBeyondEnd", () => {
  const ends = new Map<string, number | null>([
    ["fatimides", 1171],
    ["omeyyades", 750],
    ["songhai", 1591],
    ["maroc", null],
  ]);

  it("signale la partie après la date de fin, garde les phases tardives telles quelles", () => {
    const { territories, beyond } = markBeyondEnd(
      [
        shape("fatimides", 1152, 1168),
        shape("fatimides", 1169, 1176),
        shape("omeyyades", 740, 750),
        shape("omeyyades", 751, 756),
        shape("songhai", 1580, 1594),
        shape("songhai", 1595, 1608),
        shape("maroc", 1956, 2024),
        shape("inconnu", 900, 950),
      ],
      ends,
      new Set(["songhai"]),
    );
    expect(
      territories.map((t) => [
        t.properties.slug,
        t.properties.from,
        t.properties.to,
        t.properties.beyondEnd ?? null,
      ]),
    ).toEqual([
      ["fatimides", 1152, 1168, null],
      ["fatimides", 1169, 1171, null],
      ["fatimides", 1172, 1176, 1171],
      ["omeyyades", 740, 750, null],
      ["omeyyades", 751, 756, 750],
      ["songhai", 1580, 1591, null],
      ["songhai", 1592, 1594, 1591],
      ["songhai", 1595, 1608, null],
      ["maroc", 1956, 2024, null],
      ["inconnu", 900, 950, null],
    ]);
    expect(beyond).toEqual([
      { slug: "fatimides", end: 1171, sourceEnd: 1176, flagged: 1 },
      { slug: "omeyyades", end: 750, sourceEnd: 756, flagged: 1 },
      { slug: "songhai", end: 1591, sourceEnd: 1594, flagged: 1 },
    ]);
  });
});

describe("readLatePhases", () => {
  const slugs = new Set(["songhai"]);

  it("lit les slugs et refuse une ligne invalide", () => {
    expect(readLatePhases("slug,note\nsonghai,Dendi\n", slugs)).toEqual(new Set(["songhai"]));
    expect(() => readLatePhases("slug,note\n,x\n", slugs)).toThrow("sans slug");
    expect(() => readLatePhases("slug,note\nx,y\n", slugs)).toThrow("slug inconnu x");
    expect(() => readLatePhases("slug,note\nsonghai,\n", slugs)).toThrow("sans note");
  });

  it("le fichier versionné est valide", () => {
    const all = new Set(
      readCuratedPolities(readFileSync("data/curated/polities.csv", "utf8")).map((p) => p.slug),
    );
    const phases = readLatePhases(readFileSync("data/curated/late-phases.csv", "utf8"), all);
    expect(phases.has("songhai")).toBe(true);
    expect(phases.has("omeyyades")).toBe(false);
  });
});
