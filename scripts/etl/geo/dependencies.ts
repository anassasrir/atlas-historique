/**
 * États dépendants (`data/curated/dependencies.csv`, plan 2026-12-12) : un protectorat, un mandat
 * ou un vassal garde sa couleur sur la carte, avec la mention « (protectorat français) » jusqu'à
 * son indépendance ; la mention disparaît ensuite.
 *
 * - Les formes de la dynastie sur la période passent en `control = vassal`, avec le suzerain et
 *   la clé de la mention (`dependency`, message `map.dependency.<kind>.<overlord>`).
 * - Les années où Cliopatria fond l'État dans l'empire du suzerain (Maroc de 1912 à 1955 dans
 *   « Afrique française ») reprennent sa forme d'une année donnée (`shape` : `1911`, ou la forme
 *   d'une autre entrée de l'atlas, `royaume-d-egypte@1922`), découpée au besoin par les formes
 *   Cliopatria d'autres États (`minus`, `within` : zone espagnole du Maroc).
 *
 * Seuls les États qui survivent sont concernés : une colonie annexée (Algérie française) reste
 * dans l'empire colonial, faute d'État local.
 */
import { parseCsv } from "../lib/csv";
import type { Territory } from "./cliopatria";
import type { MultiPolygonGeometry, PolygonGeometry } from "./types";

/**
 * `nominal` : suzeraineté seulement reconnue (prière du vendredi, monnaie), hachures espacées ;
 * `membre` : prince du Saint-Empire, maître chez lui, hachures espacées ;
 * `union` : même souverain, deux États, sans hachures ;
 * `satellite` : État créé ou dirigé par une puissance (républiques sœurs, royaumes napoléoniens).
 */
export const DEPENDENCY_KINDS = [
  "protectorat",
  "mandat",
  "vassal",
  "tributaire",
  "nominal",
  "membre",
  "union",
  "satellite",
] as const;
export type DependencyKind = (typeof DEPENDENCY_KINDS)[number];

/** Suzerains connus : slug de l'atlas s'il y est (lien au survol), sinon null. */
export const OVERLORDS: Readonly<Record<string, string | null>> = {
  ottomans: "ottomans",
  abbassides: "abbassides",
  moghols: "moghols",
  maroc: null,
  france: null,
  espagne: null,
  royaumeUni: null,
  italie: null,
  russie: null,
  pologne: null,
  danemark: null,
  angleterre: null,
  allemagne: null,
  sardaigne: "royaume-de-sardaigne",
  mongols: null,
  mamelouks: "mamelouks",
  hordeDor: "horde-d-or",
  saintEmpire: "saint-empire-romain-germanique",
  royaumeDeFrance: "royaume-de-france",
};

/** Dessin sur la carte : hachures serrées, espacées (`nominal`) ou aucune (`direct`). */
const CONTROLS: Readonly<Record<DependencyKind, Territory["properties"]["control"]>> = {
  protectorat: "vassal",
  mandat: "vassal",
  vassal: "vassal",
  tributaire: "vassal",
  satellite: "vassal",
  nominal: "nominal",
  membre: "nominal",
  union: "direct",
};

export interface Dependency {
  slug: string;
  from: number;
  to: number;
  kind: DependencyKind;
  overlord: string;
  /** Forme qui couvre les années sans forme de la période (dynastie et année) ; null : rien à combler. */
  shape: { slug: string; year: number } | null;
  /** Identifiants Wikidata des formes Cliopatria retirées de la forme reprise. */
  minus: string[];
  /** Identifiants Wikidata des formes Cliopatria auxquelles la forme reprise est réduite. */
  within: string[];
  source: string;
  /** Clé d'une note affichée au survol (`map.notes.<clé>`). */
  mapNote: string | null;
}

/** Clé de la mention : `protectorat.france` → message `map.dependency.protectorat.france`. */
export const dependencyKey = (d: Pick<Dependency, "kind" | "overlord">) =>
  `${d.kind}.${d.overlord}`;

const ids = (cell: string | undefined) =>
  (cell ?? "")
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);

/** Lit `dependencies.csv` ; vérifie dynastie, années, type, suzerain, source et découpes. */
export function readDependencies(
  text: string,
  slugs: ReadonlySet<string>,
  sources: ReadonlySet<string>,
): Dependency[] {
  const rows = parseCsv(text).map((row, i) => {
    const where = `dependencies.csv, ligne ${i + 2}`;
    const slug = row.slug?.trim() ?? "";
    if (!slugs.has(slug)) throw new Error(`${where} : slug « ${slug} » absent de polities.csv`);
    const from = Number(row.from);
    const to = Number(row.to);
    if (!Number.isInteger(from) || !Number.isInteger(to) || from > to)
      throw new Error(`${where} : années ${row.from}-${row.to}`);
    const kind = row.kind?.trim() as DependencyKind;
    if (!DEPENDENCY_KINDS.includes(kind)) throw new Error(`${where} : type « ${row.kind} »`);
    const overlord = row.overlord?.trim() ?? "";
    if (!(overlord in OVERLORDS)) throw new Error(`${where} : suzerain « ${overlord} » inconnu`);
    const source = row.source?.trim() ?? "";
    if (!sources.has(source)) throw new Error(`${where} : source « ${source} » inconnue`);
    const shape = readShape(row.shape?.trim() ?? "", slug, slugs, where);
    const minus = ids(row.minus);
    const within = ids(row.within);
    if ((minus.length > 0 || within.length > 0) && shape === null)
      throw new Error(`${where} : minus / within sans shape`);
    if (minus.length > 0 && within.length > 0)
      throw new Error(`${where} : minus et within à la fois`);
    if (!row.note?.trim()) throw new Error(`${where} : note manquante`);
    return {
      slug,
      from,
      to,
      kind,
      overlord,
      shape,
      minus,
      within,
      source,
      mapNote: row.map_note?.trim() || null,
    };
  });
  // Deux lignes d'une même dynastie sur les mêmes années : seulement des parts découpées
  // (zones française et espagnole du Maroc), sinon la mention serait ambiguë.
  for (const [i, a] of rows.entries())
    for (const b of rows.slice(i + 1))
      if (a.slug === b.slug && a.from <= b.to && b.from <= a.to && !(isPart(a) && isPart(b)))
        throw new Error(
          `dependencies.csv : ${a.slug}, périodes ${a.from}-${a.to} et ${b.from}-${b.to} superposées`,
        );
  return rows;
}

/** `1911` (forme de la dynastie) ou `royaume-d-egypte@1922` ; vide : null. */
function readShape(
  cell: string,
  slug: string,
  slugs: ReadonlySet<string>,
  where: string,
): Dependency["shape"] {
  if (!cell) return null;
  const [, other, year] = /^(?:([a-z0-9-]+)@)?(-?\d+)$/.exec(cell) ?? [];
  if (!year) throw new Error(`${where} : shape « ${cell} »`);
  if (other && !slugs.has(other)) throw new Error(`${where} : shape, slug « ${other} » inconnu`);
  return { slug: other ?? slug, year: Number(year) };
}

const isPart = (d: Dependency) => d.minus.length > 0 || d.within.length > 0;

/** Propriétés d'une forme dépendante. */
function dependent(t: Territory["properties"], d: Dependency, from: number, to: number) {
  return {
    ...t,
    from,
    to,
    control: CONTROLS[d.kind],
    overlord: OVERLORDS[d.overlord] ?? null,
    overlordName: null,
    dependency: dependencyKey(d),
    note: d.mapNote ?? t.note ?? null,
  };
}

/**
 * Formes des dynasties dépendantes : une forme qui chevauche une période est coupée à ses bornes,
 * la part comprise devient dépendante. Les lignes découpées (`minus`, `within`) ne marquent rien :
 * elles ne servent qu'à combler les années sans forme.
 */
export function markDependencies(
  territories: readonly Territory[],
  dependencies: readonly Dependency[],
): Territory[] {
  let out = [...territories];
  for (const d of dependencies.filter((x) => !isPart(x))) {
    out = out.flatMap((t) => {
      const p = t.properties;
      if (p.slug !== d.slug || p.to < d.from || p.from > d.to) return [t];
      const pieces: Territory[] = [];
      if (p.from < d.from) pieces.push({ ...t, properties: { ...p, to: d.from - 1 } });
      const from = Math.max(p.from, d.from);
      const to = Math.min(p.to, d.to);
      pieces.push({ ...t, properties: dependent(p, d, from, to) });
      if (p.to > d.to) pieces.push({ ...t, properties: { ...p, from: d.to + 1 } });
      return pieces;
    });
  }
  return out;
}

/** Années de [from, to] sans forme de la dynastie, en intervalles. */
export function gaps(
  territories: readonly Territory[],
  slug: string,
  from: number,
  to: number,
): [number, number][] {
  const own = territories.filter((t) => t.properties.slug === slug);
  const out: [number, number][] = [];
  let start: number | null = null;
  for (let year = from; year <= to + 1; year++) {
    const covered =
      year <= to && own.some((t) => t.properties.from <= year && year <= t.properties.to);
    if (!covered && year <= to) start ??= year;
    else if (start !== null) {
      out.push([start, year - 1]);
      start = null;
    }
  }
  return out;
}

/** Géométries de la dynastie à l'année `year`, réunies ; null si elle n'a pas de forme. */
export function shapeAt(
  territories: readonly Territory[],
  slug: string,
  year: number,
): PolygonGeometry | MultiPolygonGeometry | null {
  const polygons = territories
    .filter(
      (t) => t.properties.slug === slug && t.properties.from <= year && year <= t.properties.to,
    )
    .flatMap((t) =>
      t.geometry.type === "Polygon" ? [t.geometry.coordinates] : t.geometry.coordinates,
    );
  if (polygons.length === 0) return null;
  return polygons.length === 1
    ? { type: "Polygon", coordinates: polygons[0]! }
    : { type: "MultiPolygon", coordinates: polygons };
}

/** Formes qui comblent les années sans forme d'une période, avec la géométrie déjà découpée. */
export function fillGaps(
  territories: readonly Territory[],
  d: Dependency,
  geometry: PolygonGeometry | MultiPolygonGeometry,
): Territory[] {
  return gaps(territories, d.slug, d.from, d.to).map(([from, to]) => ({
    type: "Feature",
    properties: dependent(
      {
        slug: d.slug,
        from,
        to,
        control: "vassal",
        overlord: null,
        overlordName: null,
        ref: `dependencies.csv : forme ${d.shape?.slug}@${d.shape?.year}${d.minus.length > 0 ? ` sans ${d.minus.join(", ")}` : ""}${d.within.length > 0 ? ` dans ${d.within.join(", ")}` : ""}`,
      },
      d,
      from,
      to,
    ),
    geometry,
  }));
}
