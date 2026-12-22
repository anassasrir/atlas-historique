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
  /** Principaux échanges (clés traduites dans `map.goods`). */
  goods: string[];
  /** Sources (auteur, titre, date), détaillées sur la page des sources. */
  src: string[];
}

/**
 * Personnage (plan 2026-12-13) : placé à son lieu principal de sa naissance à sa mort, avec la
 * dynastie de ce lieu au milieu de sa vie.
 */
/**
 * Domaines des personnages célèbres (data/curated/famous-figures.csv), dans l'ordre de la liste
 * « Personnages célèbres ».
 */
export const FAMOUS_DOMAINS = [
  "sciences",
  "medecine",
  "philosophie",
  "lettres",
  "histoire",
  "voyage",
  "mystique",
  "droit",
  "arts",
  "musique",
  "cinema",
  "sport",
  "politique",
  "resistance",
  "criminalite",
] as const;
export type FamousDomain = (typeof FAMOUS_DOMAINS)[number];

/**
 * Fiche d'un personnage célèbre (`famous.<langue>.json`, chargé à l'ouverture de la première
 * fiche) : biographie (introduction Wikipédia), œuvres majeures et contemporain mondial.
 */
export interface FamousRecord {
  /** Nom arabe (pages en français et en anglais), écrit sous le nom latin. */
  ar?: string;
  /** Paragraphes de l'introduction Wikipédia (CC BY-SA, crédit sur la page des sources). */
  bio?: string[];
  /** Langue de la biographie quand elle diffère de celle de la page (repli). */
  lang?: "fr" | "en" | "ar";
  /** Œuvres majeures (Wikidata P800). */
  works?: string[];
  /** Contemporain mondial : nom, naissance, mort. */
  con?: [string, number, number];
}
export type FamousData = Record<string, FamousRecord>;

export interface FigureRecord {
  id: string;
  at: [number, number];
  n: string;
  /** Années d'affichage (une date manquante est estimée). */
  from: number;
  to: number;
  /** Naissance et mort connues (`null` si Wikidata ne les donne pas). */
  life: [number | null, number | null];
  /** Dynastie liée (slug) ; absente avant tout État de l'atlas (le Prophète). */
  d?: string;
  /** Notoriété : nombre d'éditions de Wikipédia. */
  r: number;
  /** Rôles (occupations Wikidata). */
  role?: string;
  /** Lieu principal (activité, sinon mort, sinon naissance). */
  p?: string;
  w?: string;
  /** Personnage célèbre : son domaine (fiche détaillée dans `famous.<langue>.json`). */
  f?: FamousDomain;
}

export interface LayersData {
  battles: BattleRecord[];
  cities: CityRecord[];
  monuments: MonumentRecord[];
  routes: RouteRecord[];
  figures: FigureRecord[];
}

/** Boutons de calques, dans l'ordre de la maquette, et leur clé dans l'adresse (`?calques=`). */
export const LAYERS = ["cities", "monuments", "routes", "naval", "battles", "figures"] as const;
export type LayerKey = (typeof LAYERS)[number];
export const LAYER_PARAM: Record<LayerKey, string> = {
  cities: "villes",
  monuments: "monuments",
  routes: "routes",
  naval: "navales",
  battles: "batailles",
  figures: "personnages",
};

/**
 * Calques actifs d'après l'adresse ; sans paramètre, aucun : la carte s'ouvre sur les
 * territoires seuls, on ajoute les calques voulus. Valeurs inconnues ignorées.
 */
export function parseLayers(raw: string | undefined | null): LayerKey[] {
  if (raw === undefined || raw === null) return [];
  const wanted = new Set(raw.split(","));
  return LAYERS.filter((key) => wanted.has(LAYER_PARAM[key]));
}

/** Valeur de `?calques=` ; `null` quand aucun n'est actif, comme par défaut (adresse plus courte). */
export function layersParam(active: readonly LayerKey[]): string | null {
  if (active.length === 0) return null;
  return LAYERS.filter((key) => active.includes(key))
    .map((key) => LAYER_PARAM[key])
    .join(",");
}

/**
 * Une bataille reste sur la carte dix ans. Sans fondu : une opacité qui dépend de l'âge de la
 * bataille (expression sur les données) masquait celles de l'année même dans MapLibre.
 */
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
    figures: collection(
      data.figures.map((f) => point(f.at, { id: f.id, from: f.from, to: f.to, r: f.r })),
    ),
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

/** Dernière année des territoires (Cliopatria) ; la frise, elle, va jusqu'à l'année en cours. */
export const LAST_MAP_YEAR = 2024;

/** Année des territoires à montrer : la dernière connue pour les années qui suivent. */
export const mapYear = (year: number): number => Math.min(year, LAST_MAP_YEAR);

/** Dynasties dont la ville est la capitale l'année choisie. */
export function capitalOf(city: CityRecord, year: number): string[] {
  const at = mapYear(year);
  return [...new Set(city.c.filter(([, from, to]) => from <= at && at <= to).map(([s]) => s))];
}

/** Zoom permis par la carte (AtlasMap). */
export const VIEW_ZOOM = { min: 1.5, max: 9 } as const;

/** Cadrage partagé dans l'adresse : `?z=4.5&c=12.34,33.21` (longitude, latitude). */
export interface View {
  zoom: number;
  center: [number, number];
}

/** Cadrage lu dans l'adresse ; `null` si absent ou invalide. */
export function parseView(z: string | undefined | null, c: string | undefined | null): View | null {
  if (!z || !c) return null;
  const zoom = Number(z);
  const [lon, lat, extra] = c.split(",").map(Number);
  if (extra !== undefined || lon === undefined || lat === undefined) return null;
  if (!Number.isFinite(zoom) || zoom < VIEW_ZOOM.min || zoom > VIEW_ZOOM.max) return null;
  if (!(Math.abs(lon) <= 180) || !(Math.abs(lat) <= 85)) return null;
  return { zoom, center: [lon, lat] };
}

/** Paramètres d'adresse d'un cadrage : deux décimales (environ 1 km). */
export function viewParams({ zoom, center: [lon, lat] }: View): { z: string; c: string } {
  return { z: zoom.toFixed(2), c: `${lon.toFixed(2)},${lat.toFixed(2)}` };
}
