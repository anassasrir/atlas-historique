import { describe, expect, it } from "vitest";
import { mapContested, readContestedZones } from "./contested";

const SOURCES = new Set(["natural-earth"]);
const HEADER = "key,ne_name,from,to,source,note\n";
const square = {
  type: "Polygon" as const,
  coordinates: [
    [
      [33.12345, 35.12345],
      [34, 35],
      [34, 36],
      [33.12345, 35.12345],
    ],
  ],
};

describe("readContestedZones", () => {
  it("lit une zone datée et sourcée", () => {
    expect(
      readContestedZones(`${HEADER}chypre-nord,N. Cyprus,1974,2024,natural-earth,`, SOURCES),
    ).toEqual([
      { key: "chypre-nord", neName: "N. Cyprus", from: 1974, to: 2024, source: "natural-earth" },
    ]);
  });

  it.each([
    ["clé invalide", "Chypre,N. Cyprus,1974,2024,natural-earth,", /clé/],
    ["années inversées", "a,N. Cyprus,2024,1974,natural-earth,", /années/],
    ["source inconnue", "a,N. Cyprus,1974,2024,onu,", /source/],
    ["nom manquant", "a,,1974,2024,natural-earth,", /Natural Earth/],
  ])("refuse : %s", (_, row, error) => {
    expect(() => readContestedZones(`${HEADER}${row}`, SOURCES)).toThrow(error);
  });

  it("refuse une clé en double", () => {
    const row = "a,N. Cyprus,1974,2024,natural-earth,\n";
    expect(() => readContestedZones(`${HEADER}${row}${row}`, SOURCES)).toThrow(/double/);
  });
});

describe("mapContested", () => {
  it("associe la forme Natural Earth et arrondit au millième", () => {
    const zones = readContestedZones(
      `${HEADER}chypre-nord,N. Cyprus,1974,2024,natural-earth,`,
      SOURCES,
    );
    const out = mapContested(
      [
        { properties: { BRK_NAME: "Artsakh" }, geometry: square },
        { properties: { BRK_NAME: "N. Cyprus" }, geometry: square },
      ],
      zones,
    );
    expect(out.features).toHaveLength(1);
    expect(out.features[0]!.properties).toEqual({ key: "chypre-nord", from: 1974, to: 2024 });
    expect(out.features[0]!.geometry.coordinates[0]![0]).toEqual([33.123, 35.123]);
  });

  it("échoue si la forme manque", () => {
    const zones = readContestedZones(`${HEADER}a,Nulle part,1974,2024,natural-earth,`, SOURCES);
    expect(() => mapContested([], zones)).toThrow(/absent/);
  });
});
