/**
 * Monuments (étape 3.4) : liste faite à la main (data/curated/monuments.csv), complétée par
 * Wikidata (noms, position P625, date de construction P571, articles Wikipédia). Chaque monument
 * entre dans le graphe comme un lieu de sous-type `monument`.
 */
import { searchText } from "../../src/lib/normalize";
import { coordinates, type Graph, type GraphEntity } from "./graph";
import type { Sphere } from "../../src/atlases/config";
import { parseCsv } from "./lib/csv";
import { readSpheres } from "./polities";
import type { WbEntity } from "./wikidata/entities";
import { aliases, labels, pickYear, wikipediaTitles } from "./wikidata/parse";
import { placeReligions, type Family } from "./religions";

export const MONUMENT_CATEGORIES = [
  "mosquee",
  "madrasa",
  "sanctuaire",
  "mausolee",
  "minaret",
  "palais",
  "citadelle",
  "observatoire",
  "eglise",
  "abbaye",
  "synagogue",
  "temple",
  "pyramide",
  "site",
  "theatre",
  "tour",
  "pont",
  "memorial",
  "ouvrage",
] as const;
export type MonumentCategory = (typeof MONUMENT_CATEGORIES)[number];

export interface CuratedMonument {
  wikidataId: string;
  slug: string;
  category: MonumentCategory;
  /** Année saisie quand Wikidata n'en donne pas ou qu'elle ne convient pas (Sainte-Sophie, 1453). */
  from: number | null;
  /** Année saisie approximative (« ~600 » dans la liste), affichée « vers 600 ». */
  circa: boolean;
  /** Atlas qui le montrent. */
  spheres: Sphere[];
}

export function readMonuments(csv: string): CuratedMonument[] {
  const file = "monuments.csv";
  const ids = new Set<string>();
  const slugs = new Set<string>();
  return parseCsv(csv).map((row, index) => {
    const line = index + 2;
    const wikidataId = row.wikidata_id ?? "";
    if (!/^Q\d+$/.test(wikidataId))
      throw new Error(`${file} ligne ${line} : identifiant « ${wikidataId} »`);
    const slug = row.slug ?? "";
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug))
      throw new Error(`${file} ligne ${line} : slug « ${slug} »`);
    if (ids.has(wikidataId) || slugs.has(slug))
      throw new Error(`${file} ligne ${line} : ${wikidataId} ou ${slug} en double`);
    ids.add(wikidataId);
    slugs.add(slug);
    const category = row.category as MonumentCategory;
    if (!MONUMENT_CATEGORIES.includes(category))
      throw new Error(`${file} ligne ${line} : catégorie « ${row.category} »`);
    const circa = row.from?.startsWith("~") ?? false;
    const from = row.from ? Number(row.from.replace(/^~/, "")) : null;
    if (from !== null && !Number.isInteger(from))
      throw new Error(`${file} ligne ${line} : année « ${row.from} »`);
    const spheres = readSpheres(row.spheres, `${file} ligne ${line}`);
    return { wikidataId, slug, category, from, circa, spheres };
  });
}

/**
 * Ajoute les monuments au graphe. Un monument sans position ou sans date (ni saisie ni sur
 * Wikidata) est écarté et signalé. Un lieu déjà présent (lieu d'une bataille, par exemple) devient
 * un monument et garde son slug.
 */
export function addMonuments(
  graph: Graph,
  monuments: readonly CuratedMonument[],
  entities: ReadonlyMap<string, WbEntity>,
  /** Familles des religions (religions.csv) : un lieu de culte entre dans l'atlas de sa religion. */
  families: ReadonlyMap<string, Family> = new Map(),
): { graph: Graph; dropped: string[] } {
  const dropped: string[] = [];
  const byId = new Map(graph.entities.map((e) => [e.wikidataId, e]));
  const taken = new Set(graph.entities.filter((e) => e.kind === "place").map((e) => e.slug));
  const added: GraphEntity[] = [];
  for (const m of monuments) {
    const entity = entities.get(m.wikidataId);
    const location = entity ? coordinates(entity) : null;
    const picked = entity ? pickYear(entity, "P571", "earliest") : undefined;
    const start = m.from ?? picked?.year;
    if (!entity || !location || start === undefined) {
      dropped.push(m.wikidataId);
      continue;
    }
    const known = byId.get(m.wikidataId);
    const name = labels(entity);
    const alt = aliases(entity);
    const monument: GraphEntity = {
      kind: "place",
      subtype: "monument",
      category: m.category,
      wikidataId: m.wikidataId,
      slug: known?.slug ?? (taken.has(m.slug) ? `${m.slug}-monument` : m.slug),
      name,
      altNames: alt,
      startYear: start,
      // Date Wikidata au siècle ou à la décennie près : affichée « vers ».
      startPrecision: m.from === null ? picked!.precision : m.circa ? "circa" : "year",
      endYear: null,
      endPrecision: "year",
      location,
      spheres: [
        ...new Set([...(known?.spheres ?? []), ...m.spheres, ...placeReligions(entity, families)]),
      ],
      searchText: searchText([name.fr, name.en, name.ar, ...alt]),
      wikipedia: wikipediaTitles(entity),
    };
    if (known) Object.assign(known, monument);
    else added.push(monument);
  }
  return { graph: { ...graph, entities: [...graph.entities, ...added] }, dropped };
}
