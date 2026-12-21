/**
 * Page complète d'une dynastie (étape 4a) : calculs faits au build à partir des fichiers publiés
 * de la carte (`public/atlas/musulman/`), sans base de données ni appel réseau.
 * - étendue à l'apogée (forme la plus vaste) et mini-carte SVG ;
 * - monuments situés dans ses territoires pendant son règne ;
 * - dynasties contemporaines ;
 * - lien « Situer sur la carte » (année, centre et zoom).
 */

import { century } from "./calendar";

export type Position = [number, number];
export type Ring = Position[];
export type Geometry =
  { type: "Polygon"; coordinates: Ring[] } | { type: "MultiPolygon"; coordinates: Ring[][] };

export interface TerritoryFeature {
  properties: { slug: string; from: number; to: number };
  geometry: Geometry;
}

/** Entrée de `polities.json` : nom dans les trois langues, dates et emblème. */
export interface PolityEntry {
  name: { fr: string; en: string; ar: string };
  start: number | null;
  end: number | null;
  emblem?: { src: string; author: string; license: string; page?: string };
}

export type PolityIndex = Record<string, PolityEntry>;

const polygons = (g: Geometry): Ring[][] =>
  g.type === "Polygon" ? [g.coordinates] : g.coordinates;

/** Aire signée d'un anneau (degrés carrés, plan) : formule du lacet. */
export function ringArea(ring: Ring): number {
  let sum = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++)
    sum += (ring[j]![0] - ring[i]![0]) * (ring[j]![1] + ring[i]![1]);
  return sum / 2;
}

/**
 * Aire approchée d'une forme (degrés carrés corrigés de la latitude) : anneau extérieur moins les
 * trous, pour comparer les formes d'une même dynastie entre elles.
 */
export function geometryArea(g: Geometry): number {
  let total = 0;
  for (const [outer, ...holes] of polygons(g)) {
    if (!outer || outer.length === 0) continue;
    const lat = outer.reduce((s, p) => s + p[1], 0) / outer.length;
    const k = Math.cos((lat * Math.PI) / 180);
    total += k * (Math.abs(ringArea(outer)) - holes.reduce((s, h) => s + Math.abs(ringArea(h)), 0));
  }
  return total;
}

/** Forme la plus vaste de la dynastie : son étendue à l'apogée. */
export function apogee(features: readonly TerritoryFeature[], slug: string) {
  let best: TerritoryFeature | null = null;
  let bestArea = -1;
  for (const f of features) {
    if (f.properties.slug !== slug) continue;
    const area = geometryArea(f.geometry);
    if (area > bestArea) [best, bestArea] = [f, area];
  }
  return best;
}

/** Rectangle englobant [ouest, sud, est, nord]. */
export function bbox(g: Geometry): [number, number, number, number] {
  let [w, s, e, n] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const poly of polygons(g))
    for (const ring of poly)
      for (const [x, y] of ring) {
        w = Math.min(w, x);
        e = Math.max(e, x);
        s = Math.min(s, y);
        n = Math.max(n, y);
      }
  return [w, s, e, n];
}

const intersects = (a: readonly number[], b: readonly number[]) =>
  a[0]! <= b[2]! && b[0]! <= a[2]! && a[1]! <= b[3]! && b[1]! <= a[3]!;

/** Point dans un anneau (lancer de rayon). */
function inRing([x, y]: Position, ring: Ring): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i]!;
    const [xj, yj] = ring[j]!;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** Point dans une forme : dans un anneau extérieur et hors de ses trous. */
export function contains(g: Geometry, p: Position): boolean {
  return polygons(g).some(
    ([outer, ...holes]) => !!outer && inRing(p, outer) && !holes.some((h) => inRing(p, h)),
  );
}

/** Forme datée sans dynastie de l'atlas (voisin en gris). */
export interface ContextFeature {
  properties: { from: number; to: number };
  geometry: Geometry;
}

export interface MiniMap {
  /** Années de la forme retenue. */
  from: number;
  to: number;
  viewBox: string;
  /** Chemin SVG de la dynastie. */
  own: string;
  /** Chemins SVG des autres États de la même année, dans le cadre. */
  others: string[];
}

/** Marge autour de la dynastie (part de sa plus grande dimension). */
const MARGIN = 0.25;
/** Largeur du dessin (unités SVG). */
const WIDTH = 400;

/**
 * Mini-carte de l'étendue à l'apogée (maquette 03) : la dynastie, et en fond les autres États
 * de cette année qui entrent dans le cadre, dont les voisins hors de l'atlas (`context`).
 * Projection équirectangulaire corrigée de la latitude.
 */
export function miniMap(
  features: readonly TerritoryFeature[],
  slug: string,
  context: readonly ContextFeature[] = [],
): MiniMap | null {
  const top = apogee(features, slug);
  if (!top) return null;
  const [w, s, e, n] = bbox(top.geometry);
  const k = Math.cos((((s + n) / 2) * Math.PI) / 180);
  const pad = Math.max((e - w) * k, n - s, 1) * MARGIN;
  const frame = [w - pad / k, s - pad, e + pad / k, n + pad];
  const scale = WIDTH / ((frame[2]! - frame[0]!) * k);
  const height = Math.round((frame[3]! - frame[1]!) * scale);
  const pt = ([x, y]: Position) =>
    `${Math.round((x - frame[0]!) * k * scale)} ${Math.round((frame[3]! - y) * scale)}`;
  const path = (g: Geometry) =>
    polygons(g)
      .flatMap((poly) => poly.map((ring) => `M${ring.map(pt).join("L")}Z`))
      .join("");
  const year = top.properties.from;
  const others = [...features.filter((f) => f.properties.slug !== slug), ...context]
    .filter(
      (f) =>
        f.properties.from <= year && year <= f.properties.to && intersects(bbox(f.geometry), frame),
    )
    .map((f) => path(f.geometry));
  return {
    from: top.properties.from,
    to: top.properties.to,
    viewBox: `0 0 ${WIDTH} ${height}`,
    own: path(top.geometry),
    others,
  };
}

/**
 * Adresse « Situer sur la carte » : année de l'apogée, centre et zoom qui montrent toute la forme.
 * Sans forme connue, l'année de début seulement.
 */
export function locateQuery(
  features: readonly TerritoryFeature[],
  slug: string,
  start: number | null,
): string {
  const top = apogee(features, slug);
  if (!top) return start === null ? "" : `annee=${start}`;
  const [w, s, e, n] = bbox(top.geometry);
  const span = Math.max(e - w, (n - s) * 1.5, 0.5);
  const z = Math.min(7, Math.max(2, Math.floor(Math.log2(360 / span))));
  const round = (v: number) => Math.round(v * 100) / 100;
  return `annee=${top.properties.from}&z=${z}&c=${round((w + e) / 2)},${round((s + n) / 2)}`;
}

export interface Monument {
  id: string;
  at: Position;
  n: string;
  k: string;
  y: number;
  /** Date approximative. */
  circa?: true;
  w?: string;
}

/**
 * Monuments bâtis sous la dynastie : construits pendant son existence et situés dans une de ses
 * formes de l'année de construction (ou la plus proche après). Par ordre chronologique.
 */
export function monumentsOf(
  monuments: readonly Monument[],
  features: readonly TerritoryFeature[],
  slug: string,
  max = 8,
): Monument[] {
  const own = features.filter((f) => f.properties.slug === slug);
  if (own.length === 0) return [];
  const first = Math.min(...own.map((f) => f.properties.from));
  const last = Math.max(...own.map((f) => f.properties.to));
  return monuments
    .filter((m) => m.y >= first && m.y <= last)
    .filter((m) => {
      const shape =
        own.find((f) => f.properties.from <= m.y && m.y <= f.properties.to) ??
        own
          .filter((f) => f.properties.from >= m.y)
          .sort((a, b) => a.properties.from - b.properties.from)[0];
      return !!shape && contains(shape.geometry, m.at);
    })
    .sort((a, b) => a.y - b.y)
    .slice(0, max);
}

/** Années communes à deux périodes (fin inconnue : en cours en `now`). */
export function overlap(
  a: Pick<PolityEntry, "start" | "end">,
  b: Pick<PolityEntry, "start" | "end">,
  now: number,
): number {
  if (a.start === null || b.start === null) return 0;
  return Math.max(0, Math.min(a.end ?? now, b.end ?? now) - Math.max(a.start, b.start) + 1);
}

/** Dynasties contemporaines : les plus longues périodes communes d'abord. */
export function contemporaries(
  polities: PolityIndex,
  slug: string,
  now: number,
  max = 8,
): string[] {
  const self = polities[slug];
  if (!self) return [];
  return Object.entries(polities)
    .filter(([other]) => other !== slug)
    .map(([other, p]) => [other, overlap(self, p, now)] as const)
    .filter(([, years]) => years > 0)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, max)
    .map(([other]) => other);
}

/** Dynasties groupées par siècle de début (siècle grégorien, 7 pour 610), dans l'ordre. */
export function byCentury(polities: PolityIndex): [number, string[]][] {
  const groups = new Map<number, string[]>();
  const sorted = Object.entries(polities)
    .filter(([, p]) => p.start !== null)
    .sort((a, b) => a[1].start! - b[1].start! || a[0].localeCompare(b[0]));
  for (const [slug, p] of sorted) {
    const c = century(p.start!);
    groups.set(c, [...(groups.get(c) ?? []), slug]);
  }
  return [...groups.entries()];
}
