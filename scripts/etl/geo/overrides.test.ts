import { readdirSync, readFileSync } from "node:fs";
import { readCuratedPolities } from "../polities";
import { describe, expect, it } from "vitest";
import { readGeoOverrides } from "./overrides";

const square = [
  [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 0],
  ],
];
const file = (
  properties: Record<string, unknown>,
  geometry: unknown = { type: "Polygon", coordinates: square },
) =>
  JSON.stringify({
    type: "FeatureCollection",
    features: [{ type: "Feature", properties, geometry }],
  });
const base = { slug: "alaouites", from: 1979, to: 2024, control: "direct", ref: "test" };
const slugs = new Set(["alaouites"]);

describe("readGeoOverrides", () => {
  it("lit une forme, note facultative", () => {
    const [t] = readGeoOverrides("a.geojson", file({ ...base, note: "sahara-occidental" }), slugs);
    expect(t?.properties).toEqual({
      ...base,
      overlord: null,
      overlordName: null,
      note: "sahara-occidental",
    });
    expect(readGeoOverrides("a.geojson", file(base), slugs)[0]?.properties.note).toBeNull();
  });

  it("refuse un slug inconnu, des années, un contrôle ou une géométrie invalides", () => {
    expect(() => readGeoOverrides("a", file({ ...base, slug: "x" }), slugs)).toThrow("slug x");
    expect(() => readGeoOverrides("a", file({ ...base, from: 2025 }), slugs)).toThrow("années");
    expect(() => readGeoOverrides("a", file({ ...base, to: 1.5 }), slugs)).toThrow("années");
    expect(() => readGeoOverrides("a", file({ ...base, control: "conteste" }), slugs)).toThrow(
      "contrôle",
    );
    expect(() =>
      readGeoOverrides("a", file(base, { type: "Point", coordinates: [0, 0] }), slugs),
    ).toThrow("géométrie");
  });

  it("refuse un suzerain absent de la liste", () => {
    expect(() =>
      readGeoOverrides("a", file({ ...base, control: "vassal", overlord: "x" }), slugs),
    ).toThrow("suzerain x");
  });

  it("les formes versionnées sont valides (slugs et suzerains de polities.csv)", () => {
    const all = new Set(
      readCuratedPolities(readFileSync("data/curated/polities.csv", "utf8")).map((p) => p.slug),
    );
    const dir = "data/curated/geo-overrides";
    const shapes = readdirSync(dir).flatMap((name) =>
      readGeoOverrides(name, readFileSync(`${dir}/${name}`, "utf8"), all),
    );
    expect(shapes.find((t) => t.properties.note === "sahara-occidental")?.properties).toMatchObject(
      {
        slug: "maroc",
        from: 1979,
      },
    );
    expect(shapes.find((t) => t.properties.note === "palestine")?.properties).toMatchObject({
      slug: "palestine",
      from: 1967,
    });
    expect(
      shapes.filter((t) => t.properties.note === "golan").map((t) => t.properties.slug),
    ).toEqual(["syrie"]);
    // Chaque note a son texte dans les trois langues (map.notes.<clé>).
    const notes = [...new Set(shapes.map((t) => t.properties.note).filter((n) => n))];
    for (const locale of ["fr", "en", "ar"]) {
      const messages = JSON.parse(readFileSync(`messages/${locale}.json`, "utf8")) as {
        map: { notes: Record<string, string> };
      };
      expect(notes.filter((n) => !messages.map.notes[n!])).toEqual([]);
    }
  });
});
