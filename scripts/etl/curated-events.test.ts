import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { readCuratedEvents } from "./curated-events";
import { readCuratedPolities } from "./polities";

const header = "wikidata_id,polities,lon,lat,note\n";
const slugs = new Map([
  ["fatimides", "Q160307"],
  ["saadiens", "Q1136188"],
  ["songhai", "Q202687"],
]);

describe("readCuratedEvents", () => {
  it("lit belligérants et position facultative", () => {
    expect(
      readCuratedEvents(
        `${header}Q456993,fatimides,,,Jérusalem\nQ589285,saadiens|songhai,-0.17,16.55,Tondibi\n`,
        slugs,
      ),
    ).toEqual([
      { wikidataId: "Q456993", polities: ["Q160307"], location: null },
      { wikidataId: "Q589285", polities: ["Q1136188", "Q202687"], location: [-0.17, 16.55] },
    ]);
  });

  it("rejette identifiant, doublon, dynastie et position invalides", () => {
    expect(() => readCuratedEvents(`${header}456993,fatimides,,,\n`, slugs)).toThrow(/identifiant/);
    expect(() => readCuratedEvents(`${header}Q1,fatimides,,,\nQ1,fatimides,,,\n`, slugs)).toThrow(
      /double/,
    );
    expect(() => readCuratedEvents(`${header}Q1,inconnue,,,\n`, slugs)).toThrow(/inconnue/);
    expect(() => readCuratedEvents(`${header}Q1,fatimides,-0.17,,\n`, slugs)).toThrow(/position/);
    expect(() => readCuratedEvents(`${header}Q1,fatimides,200,10,\n`, slugs)).toThrow(/position/);
  });

  it("la liste versionnée est valide", () => {
    const polities = readCuratedPolities(readFileSync("data/curated/polities.csv", "utf8"));
    const list = readCuratedEvents(
      readFileSync("data/curated/events.csv", "utf8"),
      new Map(polities.map((p) => [p.slug, p.wikidataId])),
    );
    expect(list.length).toBeGreaterThanOrEqual(10);
  });
});
