import { describe, expect, it } from "vitest";
import { buildPoint, readCuratedPoints } from "./points";
import type { WbEntity } from "./wikidata/entities";

const header =
  "wikidata_id,slug,lon,lat,in_atlas,from,to,place,source,radius_km,over_claims,note\n";

const year = (y: number) => ({
  rank: "normal" as const,
  mainsnak: {
    snaktype: "value" as const,
    property: "P",
    datavalue: {
      type: "time",
      value: { time: `+${String(y).padStart(4, "0")}-00-00T00:00:00Z`, precision: 9 },
    },
  },
});

const aures: WbEntity = {
  id: "Q56376888",
  labels: { fr: { value: "Royaume de l'Aurès" }, en: { value: "Kingdom of the Aurès" } },
  claims: { P571: [year(484)], P576: [year(703)] },
};

describe("readCuratedPoints", () => {
  it("lit les repères, dates facultatives", () => {
    expect(
      readCuratedPoints(
        `${header}Q56376888,royaume-de-l-aures,6.35,35.25,non,,,,,,,Koceïla\nQ1642579,maghraouas,-5,34.04,oui,987,1069,Q80985,encyclopedie-berbere-maghrawa,150,oui,\n`,
      ),
    ).toEqual([
      {
        wikidataId: "Q56376888",
        slug: "royaume-de-l-aures",
        lon: 6.35,
        lat: 35.25,
        inAtlas: false,
        from: null,
        to: null,
        place: null,
        source: null,
        radiusKm: null,
        overClaims: false,
      },
      {
        wikidataId: "Q1642579",
        slug: "maghraouas",
        lon: -5,
        lat: 34.04,
        inAtlas: true,
        from: 987,
        to: 1069,
        place: "Q80985",
        source: "encyclopedie-berbere-maghrawa",
        radiusKm: 150,
        overClaims: true,
      },
    ]);
  });

  it("refuse un identifiant, des coordonnées, un in_atlas ou une année invalides", () => {
    expect(() => readCuratedPoints(`${header}X1,a,0,0,oui,,,,,,,\n`)).toThrow("identifiant");
    expect(() => readCuratedPoints(`${header}Q1,a,200,0,oui,,,,,,,\n`)).toThrow("coordonnées");
    expect(() => readCuratedPoints(`${header}Q1,a,,0,oui,,,,,,,\n`)).toThrow("coordonnées");
    expect(() => readCuratedPoints(`${header}Q1,a,0,0,peut-être,,,,,,,\n`)).toThrow("in_atlas");
    expect(() => readCuratedPoints(`${header}Q1,a,0,0,oui,vers 700,,,,,,\n`)).toThrow("année");
    expect(() => readCuratedPoints(`${header}Q1,a,0,0,oui,,,Fès,,,,\n`)).toThrow("lieu");
    expect(() => readCuratedPoints(`${header}Q1,a,0,0,oui,,,,,-5,,\n`)).toThrow("rayon");
    expect(() => readCuratedPoints(`${header}Q1,a,0,0,oui,,,,,5,non,\n`)).toThrow("over_claims");
    expect(() => readCuratedPoints(`${header}Q1,a,0,0,oui,,,,Encyclo berbère,,,\n`)).toThrow(
      "source",
    );
  });
});

describe("buildPoint", () => {
  const point = readCuratedPoints(
    `${header}Q56376888,royaume-de-l-aures,6.35,35.25,non,,,,,,,\n`,
  )[0]!;

  it("prend noms et dates sur Wikidata, début ramené à celui de l'atlas", () => {
    expect(buildPoint(point, aures, 610)).toEqual({
      slug: "royaume-de-l-aures",
      wikidataId: "Q56376888",
      lon: 6.35,
      lat: 35.25,
      inAtlas: false,
      start: 484,
      end: 703,
      from: 610,
      to: 703,
      name: { fr: "Royaume de l'Aurès", en: "Kingdom of the Aurès", ar: "Kingdom of the Aurès" },
      place: null,
      source: null,
      radiusKm: null,
      overClaims: false,
    });
  });

  it("siège nommé d'après Wikidata, source gardée", () => {
    const fes: WbEntity = {
      id: "Q80985",
      labels: { fr: { value: "Fès" }, en: { value: "Fez" }, ar: { value: "فاس" } },
      claims: {},
    };
    const seat = { ...point, from: 987, to: 1069, place: "Q80985", source: "eb" };
    expect(buildPoint(seat, aures, 610, fes)).toMatchObject({
      place: { fr: "Fès", en: "Fez", ar: "فاس" },
      source: "eb",
    });
    // Siège absent du cache : son identifiant, plutôt que rien.
    expect(buildPoint(seat, aures, 610)?.place).toEqual({
      fr: "Q80985",
      en: "Q80985",
      ar: "Q80985",
    });
  });

  it("les dates saisies priment ; sans dates ou fini avant l'atlas, le repère est écarté", () => {
    expect(buildPoint({ ...point, from: 650, to: 700 }, aures, 610)).toMatchObject({
      start: 650,
      end: 700,
      from: 650,
      to: 700,
    });
    expect(buildPoint(point, undefined, 610)).toBeNull();
    expect(buildPoint({ ...point, from: 500, to: 600 }, undefined, 610)).toBeNull();
    expect(buildPoint({ ...point, from: 700, to: 800 }, undefined, 610)?.name).toEqual({
      fr: "royaume-de-l-aures",
      en: "royaume-de-l-aures",
      ar: "royaume-de-l-aures",
    });
  });
});
