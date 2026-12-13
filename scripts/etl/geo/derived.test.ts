import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { readCuratedPolities } from "../polities";
import { readSources } from "../sources";
import type { Territory } from "./cliopatria";
import {
  applyDerived,
  boxPolygon,
  readBox,
  readDerivedShapes,
  readRef,
  type DerivedShape,
} from "./derived";

const HEADER = "slug,from,to,shape,minus,replace,source,note";
const slugs = new Set(["saadiens", "songhai"]);
const sources = new Set(["hunwick"]);
const read = (...rows: string[]) => readDerivedShapes([HEADER, ...rows].join("\n"), slugs, sources);

const square = (x: number) => ({
  type: "Polygon" as const,
  coordinates: [
    [
      [x, 0],
      [x + 1, 0],
      [x + 1, 1],
      [x, 1],
      [x, 0],
    ],
  ],
});
const shape = (slug: string, from: number, to: number): Territory => ({
  type: "Feature",
  properties: {
    slug,
    from,
    to,
    control: "direct",
    overlord: null,
    overlordName: null,
    ref: "Clio",
  },
  geometry: square(0),
});
const derived = (over: Partial<DerivedShape> = {}): DerivedShape => ({
  slug: "songhai",
  from: 1591,
  to: 1594,
  shape: { slug: "songhai", year: 1595 },
  minus: [],
  boxes: [],
  replace: true,
  source: "hunwick",
  ...over,
});

describe("readBox", () => {
  it("lit un rectangle ouest sud est nord et le change en polygone fermé", () => {
    expect(readBox("box(-20 10 7.5 40)", "x")).toEqual([-20, 10, 7.5, 40]);
    expect(boxPolygon([-20, 10, 7.5, 40]).coordinates[0]).toEqual([
      [-20, 10],
      [7.5, 10],
      [7.5, 40],
      [-20, 40],
      [-20, 10],
    ]);
  });

  it.each(["box(1 2 3)", "box(5 0 1 1)", "box(0 5 1 1)", "box(a b c d)", "box(0 -95 1 1)"])(
    "refuse %s",
    (cell) => expect(() => readBox(cell, "x")).toThrow("rectangle"),
  );
});

describe("readRef", () => {
  it("lit slug@année et vérifie le slug", () => {
    expect(readRef(" saadiens@1595 ", slugs, "x")).toEqual({ slug: "saadiens", year: 1595 });
    expect(() => readRef("saadiens", slugs, "x")).toThrow("slug@année");
    expect(() => readRef("inconnu@1", slugs, "x")).toThrow("inconnu");
  });
});

describe("readDerivedShapes", () => {
  it("lit forme, formes retirées et remplacement", () => {
    const [a, b] = read(
      "saadiens,1591,1594,saadiens@1595,saadiens@1600;songhai@1595,non,hunwick,Niger",
      "songhai,1591,1594,songhai@1595,,oui,hunwick,Dendi",
    );
    expect(a).toMatchObject({
      replace: false,
      minus: [
        { slug: "saadiens", year: 1600 },
        { slug: "songhai", year: 1595 },
      ],
    });
    expect(b).toMatchObject({ replace: true, minus: [], boxes: [] });
    const [c] = read("songhai,1,2,songhai@1,songhai@2;box(0 0 1 1),oui,hunwick,n");
    expect(c).toMatchObject({ minus: [{ slug: "songhai", year: 2 }], boxes: [[0, 0, 1, 1]] });
  });

  it("rejette slug, années, remplacement, source et note invalides", () => {
    const row = (cells: string) => () => read(cells);
    expect(row("x,1,2,songhai@1,,oui,hunwick,n")).toThrow("slug");
    expect(row("songhai,3,2,songhai@1,,oui,hunwick,n")).toThrow("années");
    expect(row("songhai,1,2,songhai@1,,peut-être,hunwick,n")).toThrow("replace");
    expect(row("songhai,1,2,songhai@1,,oui,x,n")).toThrow("source");
    expect(row("songhai,1,2,songhai@1,,oui,hunwick,")).toThrow("note");
  });

  it("colonnes absentes : erreurs explicites, formes retirées facultatives", () => {
    const csv = (header: string, row: string) => () =>
      readDerivedShapes(`${header}\n${row}`, slugs, sources);
    expect(csv("from,to,shape,replace,source,note", "1,2,songhai@1,oui,hunwick,n")).toThrow("slug");
    expect(csv("slug,from,to,shape,replace,source", "songhai,1,2,songhai@1,oui,hunwick")).toThrow(
      "note",
    );
    expect(csv("slug,from,to,replace,source,note", "songhai,1,2,non,hunwick,n")).toThrow("forme");
    expect(csv("slug,from,to,replace,source,note", "songhai,1,2,oui,hunwick,n")()[0]?.shape).toBe(
      null,
    );
    expect(
      csv("slug,from,to,shape,replace,source,note", "songhai,1,2,songhai@1,oui,hunwick,n")()[0]
        ?.minus,
    ).toEqual([]);
  });

  it("le fichier versionné est valide", () => {
    const polities = readCuratedPolities(readFileSync("data/curated/polities.csv", "utf8"));
    const list = readSources(readFileSync("data/curated/sources.yaml", "utf8"));
    const rows = readDerivedShapes(
      readFileSync("data/curated/derived-shapes.csv", "utf8"),
      new Set(polities.map((p) => p.slug)),
      new Set(list.map((s) => s.slug)),
    );
    expect(rows.length).toBeGreaterThan(0);
  });
});

describe("applyDerived", () => {
  it("retrait seul : coupe les formes de la dynastie sans rien ajouter", () => {
    const out = applyDerived(
      [shape("songhai", 1564, 1600), shape("saadiens", 1582, 1594)],
      { ...derived(), shape: null },
      null,
    );
    expect(out.map((t) => [t.properties.slug, t.properties.from, t.properties.to])).toEqual([
      ["songhai", 1564, 1590],
      ["songhai", 1595, 1600],
      ["saadiens", 1582, 1594],
    ]);
  });

  it("remplacement : coupe les formes de la dynastie et ajoute la forme dérivée", () => {
    const out = applyDerived(
      [shape("songhai", 1564, 1600), shape("songhai", 1592, 1593), shape("saadiens", 1582, 1594)],
      derived(),
      square(5),
    );
    expect(out.map((t) => [t.properties.slug, t.properties.from, t.properties.to])).toEqual([
      ["songhai", 1564, 1590],
      ["songhai", 1595, 1600],
      ["saadiens", 1582, 1594],
      ["songhai", 1591, 1594],
    ]);
    expect(out[3]?.properties.ref).toBe("derived-shapes.csv : songhai@1595");
    expect(out[3]?.geometry).toEqual(square(5));
  });

  it("ajout : garde les formes existantes, cite les formes retirées", () => {
    const out = applyDerived(
      [shape("saadiens", 1582, 1594)],
      derived({
        slug: "saadiens",
        replace: false,
        shape: { slug: "saadiens", year: 1595 },
        minus: [{ slug: "saadiens", year: 1600 }],
      }),
      square(5),
    );
    expect(out).toHaveLength(2);
    expect(out[1]?.properties).toMatchObject({
      control: "direct",
      ref: "derived-shapes.csv : saadiens@1595 sans saadiens@1600",
    });
  });
});
