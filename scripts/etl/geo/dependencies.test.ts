import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { readCuratedPolities } from "../polities";
import { readSources } from "../sources";
import type { Territory } from "./cliopatria";
import {
  dependencyKey,
  fillGaps,
  gaps,
  markDependencies,
  readDependencies,
  shapeAt,
  type Dependency,
} from "./dependencies";

const HEADER = "slug,from,to,kind,overlord,shape,minus,within,source,map_note,note";
const slugs = new Set(["maroc", "tunis", "egypte"]);
const sources = new Set(["abun-nasr"]);
const read = (...rows: string[]) => readDependencies([HEADER, ...rows].join("\n"), slugs, sources);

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
const shape = (slug: string, from: number, to: number, x = 0): Territory => ({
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
  geometry: square(x),
});
const dep = (over: Partial<Dependency> = {}): Dependency => ({
  slug: "tunis",
  from: 1881,
  to: 1955,
  kind: "protectorat",
  overlord: "france",
  shape: null,
  minus: [],
  within: [],
  source: "abun-nasr",
  mapNote: null,
  ...over,
});

describe("readDependencies", () => {
  it("lit type, suzerain, forme reprise et découpes", () => {
    const [a, b, c] = read(
      "tunis,1881,1955,protectorat,france,1884,,,abun-nasr,,Bardo",
      "egypte,1914,1921,protectorat,royaumeUni,maroc@1922,,,abun-nasr,egypte-occupation,x",
      "maroc,1912,1955,protectorat,espagne,1911,,Q1;Q2,abun-nasr,,zone",
    );
    expect(a).toMatchObject({ shape: { slug: "tunis", year: 1884 }, minus: [], mapNote: null });
    expect(b).toMatchObject({ shape: { slug: "maroc", year: 1922 }, mapNote: "egypte-occupation" });
    expect(c).toMatchObject({ within: ["Q1", "Q2"] });
    expect(read("tunis,1705,1880,vassal,ottomans,,,,abun-nasr,,x")[0]?.shape).toBeNull();
  });

  it("rejette slug, années, type, suzerain, source, forme et note invalides", () => {
    const row = (cells: string) => () => read(cells);
    expect(row("x,1,2,vassal,ottomans,,,,abun-nasr,,n")).toThrow("slug");
    expect(row("tunis,3,2,vassal,ottomans,,,,abun-nasr,,n")).toThrow("années");
    expect(row("tunis,1,2,colonie,ottomans,,,,abun-nasr,,n")).toThrow("type");
    expect(row("tunis,1,2,vassal,venise,,,,abun-nasr,,n")).toThrow("suzerain");
    expect(row("tunis,1,2,vassal,ottomans,,,,x,,n")).toThrow("source");
    expect(row("tunis,1,2,vassal,ottomans,abc,,,abun-nasr,,n")).toThrow("shape");
    expect(row("tunis,1,2,vassal,ottomans,x@3,,,abun-nasr,,n")).toThrow("inconnu");
    expect(row("tunis,1,2,vassal,ottomans,,Q1,,abun-nasr,,n")).toThrow("sans shape");
    expect(row("tunis,1,2,vassal,ottomans,3,Q1,Q2,abun-nasr,,n")).toThrow("à la fois");
    expect(row("tunis,1,2,vassal,ottomans,,,,abun-nasr,,")).toThrow("note");
  });

  it("périodes superposées d'une dynastie : seulement des parts découpées", () => {
    expect(() =>
      read(
        "tunis,1,5,vassal,ottomans,,,,abun-nasr,,n",
        "tunis,4,8,protectorat,france,,,,abun-nasr,,n",
      ),
    ).toThrow("superposées");
    expect(
      read(
        "maroc,1912,1955,protectorat,france,1911,Q1,,abun-nasr,,n",
        "maroc,1912,1955,protectorat,espagne,1911,,Q1,abun-nasr,,n",
      ),
    ).toHaveLength(2);
  });

  it("le fichier versionné est valide et chaque mention existe dans les trois langues", () => {
    const polities = readCuratedPolities(readFileSync("data/curated/polities.csv", "utf8"));
    const list = readSources(readFileSync("data/curated/sources.yaml", "utf8"));
    const deps = readDependencies(
      readFileSync("data/curated/dependencies.csv", "utf8"),
      new Set(polities.map((p) => p.slug)),
      new Set(list.map((s) => s.slug)),
    );
    expect(deps.length).toBeGreaterThan(0);
    for (const locale of ["fr", "en", "ar"]) {
      const map = (
        JSON.parse(readFileSync(`messages/${locale}.json`, "utf8")) as {
          map: {
            dependency: Record<string, Record<string, string>>;
            notes: Record<string, string>;
          };
        }
      ).map;
      for (const d of deps) {
        expect(map.dependency[d.kind]?.[d.overlord], `${locale} ${dependencyKey(d)}`).toBeTruthy();
        if (d.mapNote) expect(map.notes[d.mapNote], `${locale} ${d.mapNote}`).toBeTruthy();
      }
    }
  });
});

describe("markDependencies", () => {
  it("coupe les formes aux bornes de la période et marque la part comprise", () => {
    const out = markDependencies(
      [shape("tunis", 1870, 1890), shape("maroc", 1870, 1890)],
      [dep({ from: 1881, to: 1884, kind: "vassal", overlord: "ottomans", mapNote: "n" })],
    );
    expect(out.map((t) => [t.properties.slug, t.properties.from, t.properties.to])).toEqual([
      ["tunis", 1870, 1880],
      ["tunis", 1881, 1884],
      ["tunis", 1885, 1890],
      ["maroc", 1870, 1890],
    ]);
    expect(out[1]?.properties).toMatchObject({
      control: "vassal",
      overlord: "ottomans",
      dependency: "vassal.ottomans",
      note: "n",
    });
    expect(out[0]?.properties.dependency).toBeUndefined();
  });

  it("suzeraineté nominale : hachures espacées (control nominal)", () => {
    const [t] = markDependencies(
      [shape("tunis", 1881, 1884)],
      [dep({ kind: "nominal", overlord: "maroc" })],
    );
    expect(t?.properties).toMatchObject({
      control: "nominal",
      overlord: null,
      dependency: "nominal.maroc",
    });
  });

  it("forme comprise dans la période : marquée entière ; parts découpées : ignorées", () => {
    const out = markDependencies(
      [shape("tunis", 1890, 1900)],
      [dep(), dep({ minus: ["Q1"], shape: { slug: "tunis", year: 1884 } })],
    );
    expect(out).toHaveLength(1);
    expect(out[0]?.properties).toMatchObject({ from: 1890, to: 1900, overlord: null });
  });
});

describe("gaps et shapeAt", () => {
  const list = [
    shape("tunis", 1881, 1884),
    shape("tunis", 1890, 1892),
    shape("tunis", 1890, 1892, 5),
  ];

  it("années sans forme de la dynastie", () => {
    expect(gaps(list, "tunis", 1881, 1900)).toEqual([
      [1885, 1889],
      [1893, 1900],
    ]);
    expect(gaps(list, "tunis", 1881, 1884)).toEqual([]);
  });

  it("géométries de l'année réunies, null sans forme", () => {
    expect(shapeAt(list, "tunis", 1882)?.type).toBe("Polygon");
    const multi = shapeAt(list, "tunis", 1891);
    expect(multi?.type).toBe("MultiPolygon");
    expect(multi?.coordinates).toHaveLength(2);
    expect(shapeAt(list, "tunis", 1950)).toBeNull();
  });

  it("formes qui comblent les années sans forme, avec la géométrie donnée", () => {
    const fills = fillGaps(
      list,
      dep({ to: 1895, shape: { slug: "tunis", year: 1884 }, minus: ["Q1"] }),
      square(9),
    );
    expect(fills.map((f) => [f.properties.from, f.properties.to])).toEqual([
      [1885, 1889],
      [1893, 1895],
    ]);
    expect(fills[0]?.properties).toMatchObject({
      control: "vassal",
      dependency: "protectorat.france",
      ref: "dependencies.csv : forme tunis@1884 sans Q1",
    });
    expect(fills[0]?.geometry).toEqual(square(9));
    const within = fillGaps(
      list,
      dep({ to: 1886, shape: { slug: "tunis", year: 1884 }, within: ["Q2"] }),
      square(9),
    );
    expect(within[0]?.properties.ref).toBe("dependencies.csv : forme tunis@1884 dans Q2");
  });
});

describe("mentions des États dépendants", () => {
  it("hachures selon le lien : satellite serrées, membre de l'Empire espacées, union aucune", () => {
    const control = (over: Partial<Dependency>) =>
      markDependencies([shape("tunis", 1900, 1910)], [dep(over)])[0]?.properties.control;
    expect(control({ kind: "satellite" })).toBe("vassal");
    expect(control({ kind: "membre", overlord: "saintEmpire" })).toBe("nominal");
    expect(control({ kind: "union", overlord: "pologne" })).toBe("direct");
  });

  it("chaque lien de dependencies.csv a sa mention dans les trois langues", () => {
    const rows = readDependencies(
      readFileSync("data/curated/dependencies.csv", "utf8"),
      new Set(
        readCuratedPolities(readFileSync("data/curated/polities.csv", "utf8")).map((p) => p.slug),
      ),
      new Set(readSources(readFileSync("data/curated/sources.yaml", "utf8")).map((x) => x.slug)),
    );
    for (const locale of ["fr", "en", "ar"]) {
      const { map } = JSON.parse(readFileSync(`messages/${locale}.json`, "utf8")) as {
        map: { dependency: Record<string, Record<string, string>> };
      };
      const missing = rows.filter((d) => !map.dependency[d.kind]?.[d.overlord]).map(dependencyKey);
      expect(missing, locale).toEqual([]);
    }
  });
});
