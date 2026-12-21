import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { covering, indexShapes, type Geometry } from "./geo/gaps";
import { legsOnLand } from "./map/curve";
import { readSources } from "./sources";
import { GOODS, readTradeRoutes } from "./trade-routes";

const known = new Set(["bovill-golden-trade"]);
const route = (patch: string) => `
- slug: route-test
  kind: terrestre
  from: 750
  to: 1100
  name: { fr: Route, en: Route, ar: طريق }
  sources: [bovill-golden-trade]
  goods: [or, sel]
  path:
    - { at: [-4.27, 31.28], fr: Sijilmassa, en: Sijilmasa, ar: سجلماسة }
    - [-5.0, 25.0]
    - { at: [-7.99, 15.77], fr: Koumbi Saleh, en: Koumbi Saleh, ar: كومبي صالح }
${patch}`;

describe("readTradeRoutes", () => {
  it("lit tracé, étapes nommées et points de passage", () => {
    const [r] = readTradeRoutes(route(""), known);
    expect(r).toMatchObject({
      slug: "route-test",
      kind: "terrestre",
      from: 750,
      to: 1100,
      sources: ["bovill-golden-trade"],
      goods: ["or", "sel"],
      path: [
        [-4.27, 31.28],
        [-5, 25],
        [-7.99, 15.77],
      ],
    });
    expect(r!.stops.map((s) => s.name.fr)).toEqual(["Sijilmassa", "Koumbi Saleh"]);
  });

  it("rejette les routes mal formées", () => {
    const bad = (from: string, to: string) =>
      expect(() => readTradeRoutes(route("").replace(from, to), known));
    expect(() => readTradeRoutes("a: 1", known)).toThrow(/liste/);
    bad("slug: route-test", "slug: Route Test").toThrow(/slug/);
    expect(() => readTradeRoutes(route("").concat(route("").replace(/^\n/, "")), known)).toThrow(
      /double/,
    );
    bad("kind: terrestre", "kind: aerienne").toThrow(/type/);
    bad("to: 1100", "to: 700").toThrow(/années/);
    bad("name: { fr: Route, en: Route, ar: طريق }", "name: { fr: Route }").toThrow(/nom/);
    bad("sources: [bovill-golden-trade]", "sources: []").toThrow(/source attendue/);
    bad("sources: [bovill-golden-trade]", "sources: [inconnue]").toThrow(/absente/);
    bad("goods: [or, sel]", "goods: []").toThrow(/échanges/);
    bad("goods: [or, sel]", "goods: [or, licornes]").toThrow(/vocabulaire/);
    bad("    - [-5.0, 25.0]", "    - [-500, 25.0]").toThrow(/étape/);
    bad(", fr: Sijilmassa, en: Sijilmasa, ar: سجلماسة", "").toThrow(/sans nom/);
    expect(() =>
      readTradeRoutes(route("").replace(/ {2}path:[\s\S]*$/, "  path: [[1, 2]]\n"), known),
    ).toThrow(/deux étapes/);
  });

  it("le fichier versionné est valide et ses sources existent", () => {
    const sources = new Set(
      readSources(readFileSync("data/curated/sources.yaml", "utf8")).map((s) => s.slug),
    );
    const routes = readTradeRoutes(readFileSync("data/curated/trade-routes.yaml", "utf8"), sources);
    expect(routes.length).toBeGreaterThanOrEqual(8);
    for (const r of routes) expect(r.stops.length).toBeGreaterThanOrEqual(2);
  });

  it("chaque échange du vocabulaire est traduit en français, en anglais et en arabe", () => {
    for (const lang of ["fr", "en", "ar"]) {
      const messages = JSON.parse(readFileSync(`messages/${lang}.json`, "utf8")) as {
        map: { goods: Record<string, string> };
      };
      expect(Object.keys(messages.map.goods).sort()).toEqual([...GOODS].sort());
    }
  });

  it("routes maritimes : aucun tronçon ne coupe les terres, en ligne droite ni lissé", () => {
    const sources = new Set(
      readSources(readFileSync("data/curated/sources.yaml", "utf8")).map((s) => s.slug),
    );
    const routes = readTradeRoutes(readFileSync("data/curated/trade-routes.yaml", "utf8"), sources);
    const land = indexShapes(
      (
        JSON.parse(readFileSync("public/atlas/land.json", "utf8")) as {
          features: { geometry: Geometry }[];
        }
      ).features,
    );
    // Tronçons par voie d'eau ou par terre, voulus : les escales nommées ici en sont une extrémité
    // (Chatt al-Arab pour Bassora, rivière des Perles pour Canton, Nil et désert d'Aydhab à Qûs).
    const overland: Record<string, string[]> = {
      "route-de-l-ocean-indien": ["Bassora", "Canton"],
      "route-de-la-mer-rouge": ["Qûs", "Fostat"],
      // Volkhov et Neva pour Novgorod ; Lübeck – Hambourg se faisait par terre.
      "route-de-la-hanse": ["Novgorod", "Hambourg"],
    };
    const crossings = routes
      .filter((r) => r.kind === "maritime")
      .flatMap((r) => {
        const ends = (overland[r.slug] ?? []).map((n) => r.stops.find((s) => s.name.fr === n)!.at);
        const isEnd = (p: [number, number]) => ends.some((e) => e[0] === p[0] && e[1] === p[1]);
        return legsOnLand(r.path, (x, y) => covering(land, x, y) !== undefined)
          .filter((f) => !isEnd(r.path[f.leg]!) && !isEnd(r.path[f.leg + 1]!))
          .map(
            (f) =>
              `${r.slug} : tronçon ${f.leg} (${f.smoothed ? "lissé" : "droit"}) en ${f.at.join(", ")}`,
          );
      });
    expect(crossings).toEqual([]);
  });
});
