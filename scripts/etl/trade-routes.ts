/**
 * Routes commerciales (étape 3.4), tracées à la main dans data/curated/trade-routes.yaml : aucun
 * jeu de données libre ne les donne datées. Chaque route a ses années et au moins une source de
 * data/curated/sources.yaml ; le tracé est indicatif (étapes principales).
 */
import { parse } from "yaml";
import type { Sphere } from "../../src/atlases/config";
import { readSpheres } from "./polities";

export const ROUTE_KINDS = ["terrestre", "maritime"] as const;

/**
 * Principaux échanges d'une route (vocabulaire fermé, traduit dans `map.goods.*`) : ceux que les
 * ouvrages cités pour la route mettent en avant, pas une liste exhaustive.
 */
export const GOODS = [
  "ambre",
  "ambre-gris",
  "argent",
  "armes",
  "bois",
  "cacao",
  "cafe",
  "cauris",
  "ceramique",
  "cereales",
  "chevaux",
  "cire",
  "coca",
  "copal",
  "corail",
  "coton",
  "cuir",
  "cuivre",
  "dattes",
  "encens",
  "epices",
  "esclaves",
  "etain",
  "fer",
  "fourrures",
  "fruits-secs",
  "girofle",
  "gomme-arabique",
  "huile-d-olive",
  "indigo",
  "ivoire",
  "laine",
  "lin",
  "livres",
  "miel",
  "muscade",
  "natron",
  "noix-de-cola",
  "obsidienne",
  "or",
  "papier",
  "parfums",
  "pelerins",
  "perles",
  "pierres-precieuses",
  "plumes",
  "plumes-d-autruche",
  "poisson",
  "poivre",
  "porcelaine",
  "riz",
  "santal",
  "sel",
  "soie",
  "sucre",
  "tabac",
  "tamarin",
  "tapis",
  "textiles",
  "the",
  "turquoise",
  "verre",
  "vin",
] as const;
export type Good = (typeof GOODS)[number];
type Names = { fr: string; en: string; ar: string };

export interface TradeRoute {
  slug: string;
  kind: (typeof ROUTE_KINDS)[number];
  from: number;
  to: number;
  name: Names;
  sources: string[];
  /** Atlas qui la montrent ; à défaut, tous ceux dont elle traverse le cadre. */
  spheres?: Sphere[];
  /** Principaux échanges, dans l'ordre d'importance. */
  goods: Good[];
  /** Tracé (longitude, latitude), étapes nommées et points de passage. */
  path: [number, number][];
  /** Étapes nommées, dans l'ordre du tracé. */
  stops: { at: [number, number]; name: Names }[];
}

const isNames = (value: unknown): value is Names =>
  typeof value === "object" &&
  value !== null &&
  ["fr", "en", "ar"].every((k) => typeof (value as Record<string, unknown>)[k] === "string");

const isPoint = (value: unknown): value is [number, number] =>
  Array.isArray(value) &&
  value.length === 2 &&
  typeof value[0] === "number" &&
  typeof value[1] === "number" &&
  Math.abs(value[0]) <= 180 &&
  Math.abs(value[1]) <= 90;

/** Lit et valide les routes ; `sources` : slugs connus de sources.yaml. */
export function readTradeRoutes(yaml: string, sources: ReadonlySet<string>): TradeRoute[] {
  const data = parse(yaml) ?? [];
  if (!Array.isArray(data)) throw new Error("trade-routes.yaml : une liste est attendue");
  const slugs = new Set<string>();
  return data.map((entry: Record<string, unknown>, index): TradeRoute => {
    const slug = String(entry?.slug ?? "");
    const where = `trade-routes.yaml[${index}] ${slug}`;
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slugs.has(slug))
      throw new Error(`${where} : slug invalide ou en double`);
    slugs.add(slug);
    const kind = entry.kind as TradeRoute["kind"];
    if (!ROUTE_KINDS.includes(kind)) throw new Error(`${where} : type « ${String(kind)} »`);
    const { from, to } = entry;
    if (!Number.isInteger(from) || !Number.isInteger(to) || (from as number) > (to as number))
      throw new Error(`${where} : années « ${String(from)} – ${String(to)} »`);
    if (!isNames(entry.name)) throw new Error(`${where} : nom fr, en et ar attendu`);
    const refs = entry.sources;
    if (!Array.isArray(refs) || refs.length === 0)
      throw new Error(`${where} : au moins une source attendue`);
    for (const ref of refs)
      if (!sources.has(String(ref)))
        throw new Error(`${where} : source « ${String(ref)} » absente de sources.yaml`);
    const goods = entry.goods;
    if (!Array.isArray(goods) || goods.length === 0)
      throw new Error(`${where} : principaux échanges (goods) attendus`);
    for (const good of goods)
      if (!GOODS.includes(good as Good))
        throw new Error(`${where} : échange « ${String(good)} » hors du vocabulaire (GOODS)`);
    if (!Array.isArray(entry.path) || entry.path.length < 2)
      throw new Error(`${where} : tracé de deux étapes au moins attendu`);
    const path: [number, number][] = [];
    const stops: TradeRoute["stops"] = [];
    for (const step of entry.path as unknown[]) {
      const named = !Array.isArray(step) && typeof step === "object" && step !== null;
      const at = named ? (step as { at?: unknown }).at : step;
      if (!isPoint(at)) throw new Error(`${where} : étape ${JSON.stringify(step)}`);
      if (named && !isNames(step)) throw new Error(`${where} : étape sans nom fr, en et ar`);
      path.push(at);
      if (named) {
        const { fr, en, ar } = step as Names;
        stops.push({ at, name: { fr, en, ar } });
      }
    }
    const spheres = entry.spheres === undefined ? undefined : readSpheres(entry.spheres, where);
    return {
      slug,
      kind,
      from: from as number,
      to: to as number,
      name: entry.name,
      sources: refs.map(String),
      ...(spheres ? { spheres } : {}),
      goods: goods as Good[],
      path,
      stops,
    };
  });
}
