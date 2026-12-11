/**
 * Calques de la carte (étape 3.4, maquette 02) : batailles, batailles navales, villes (capitales),
 * monuments et routes commerciales. Un fichier par langue (`layers.<langue>.json`), chargé une fois
 * après la carte ; l'année ne fait que changer les filtres, sans appel réseau.
 */
import type { ExpressionSpecification } from "maplibre-gl";

/** Bataille (b), siège (s) ou bataille navale (n). */
export type BattleKind = "b" | "s" | "n";

export interface BattleRecord {
  id: string;
  k: BattleKind;
  y: number;
  at: [number, number];
  n: string;
  /** Belligérants (Wikidata ne sépare pas les camps), à défaut absent. */
  sides?: string;
  /** Lieu nommé (P276). */
  place?: string;
  /** Article Wikipédia (langue de la page, à défaut une autre). */
  w?: string;
}

/** Ville capitale : [dynastie (slug), début, fin] pour chaque période où elle l'est. */
export interface CityRecord {
  id: string;
  at: [number, number];
  n: string;
  c: [string, number, number][];
  w?: string;
}

export interface MonumentRecord {
  id: string;
  at: [number, number];
  n: string;
  /** Catégorie (mosquee, madrasa, palais…), libellé `map.layers.categories.<k>`. */
  k: string;
  y: number;
  /** Date de Wikidata au siècle ou à la décennie près. */
  circa?: true;
  w?: string;
}

export interface RouteRecord {
  id: string;
  kind: "terrestre" | "maritime";
  from: number;
  to: number;
  n: string;
  path: [number, number][];
  /** Étapes nommées. */
  stops: string[];
  /** Sources (auteur, titre, date), détaillées sur la page des sources. */
  src: string[];
}

export interface LayersData {
  battles: BattleRecord[];
  cities: CityRecord[];
  monuments: MonumentRecord[];
  routes: RouteRecord[];
}

/** Boutons de calques, dans l'ordre de la maquette, et leur clé dans l'adresse (`?calques=`). */
export const LAYERS = ["cities", "monuments", "routes", "naval", "battles"] as const;
export type LayerKey = (typeof LAYERS)[number];
export const LAYER_PARAM: Record<LayerKey, string> = {
  cities: "villes",
  monuments: "monuments",
  routes: "routes",
  naval: "navales",
  battles: "batailles",
};

/** Calques actifs d'après l'adresse ; sans paramètre, tous. Valeurs inconnues ignorées. */
export function parseLayers(raw: string | undefined | null): LayerKey[] {
  if (raw === undefined || raw === null) return [...LAYERS];
  const wanted = new Set(raw.split(","));
  return LAYERS.filter((key) => wanted.has(LAYER_PARAM[key]));
}

/** Valeur de `?calques=` ; `null` quand tous sont actifs (adresse plus courte). */
export function layersParam(active: readonly LayerKey[]): string | null {
  if (LAYERS.every((key) => active.includes(key))) return null;
  return LAYERS.filter((key) => active.includes(key))
    .map((key) => LAYER_PARAM[key])
    .join(",");
}

/** Une bataille reste sur la carte dix ans, de plus en plus pâle. */
export const BATTLE_YEARS = 10;

/** Batailles de l'année et des neuf années précédentes, du type voulu (navales ou non). */
export function battleFilter(year: number, naval: boolean): ExpressionSpecification {
  return [
    "all",
    ["<=", ["get", "y"], year],
    [">", ["get", "y"], year - BATTLE_YEARS],
    naval ? ["==", ["get", "k"], "n"] : ["!=", ["get", "k"], "n"],
  ];
}

/** Opacité d'une bataille : pleine l'année même, puis de plus en plus pâle. */
export function battleOpacity(year: number): ExpressionSpecification {
  return ["interpolate", ["linear"], ["-", year, ["get", "y"]], 0, 1, BATTLE_YEARS - 1, 0.4];
}

/** Monuments déjà construits. */
export function monumentFilter(year: number): ExpressionSpecification {
  return ["<=", ["get", "y"], year];
}

/** Capitales et routes en place l'année choisie (`from`, `to`). */
export function spanFilter(year: number): ExpressionSpecification {
  return ["all", ["<=", ["get", "from"], year], [">=", ["get", "to"], year]];
}

type Point = { type: "Feature"; geometry: { type: "Point"; coordinates: [number, number] } };
const point = (at: [number, number], properties: Record<string, unknown>) =>
  ({ type: "Feature", geometry: { type: "Point", coordinates: at }, properties }) as Point & {
    properties: Record<string, unknown>;
  };

/**
 * Collections GeoJSON des calques : propriétés réduites aux filtres et à l'identifiant ; le
 * reste (noms, liens) est lu dans les enregistrements au survol.
 */
export function layersGeoJson(data: LayersData) {
  const collection = (features: unknown[]) => ({ type: "FeatureCollection" as const, features });
  // Une ville capitale de plusieurs dynasties : une forme par période, périodes fusionnées.
  const cities = data.cities.flatMap((c) =>
    mergeSpans(c.c.map(([, from, to]) => [from, to])).map(([from, to]) =>
      point(c.at, { id: c.id, from, to }),
    ),
  );
  return {
    battles: collection(data.battles.map((b) => point(b.at, { id: b.id, k: b.k, y: b.y }))),
    cities: collection(cities),
    monuments: collection(data.monuments.map((m) => point(m.at, { id: m.id, y: m.y }))),
    routes: collection(
      data.routes.map((r) => ({
        type: "Feature",
        geometry: { type: "LineString", coordinates: r.path },
        properties: { id: r.id, kind: r.kind, from: r.from, to: r.to },
      })),
    ),
  };
}

/** Fusionne des périodes qui se chevauchent ou se touchent. */
export function mergeSpans(spans: [number, number][]): [number, number][] {
  const sorted = [...spans].sort((a, b) => a[0] - b[0]);
  const out: [number, number][] = [];
  for (const [from, to] of sorted) {
    const last = out[out.length - 1];
    if (last && from <= last[1] + 1) last[1] = Math.max(last[1], to);
    else out.push([from, to]);
  }
  return out;
}

/** Dynasties dont la ville est la capitale l'année choisie. */
export function capitalOf(city: CityRecord, year: number): string[] {
  return [...new Set(city.c.filter(([, from, to]) => from <= year && year <= to).map(([s]) => s))];
}
