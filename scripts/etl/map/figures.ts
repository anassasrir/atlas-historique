/**
 * Personnages sur la carte (plan 2026-12-13) : années d'affichage et dynastie liée. Un personnage
 * est gardé si son lieu principal est dans un territoire de l'atlas pendant sa vie ; la dynastie
 * liée est celle de ce territoire au milieu de sa vie (sinon à sa mort, sinon à ses 20 ans).
 */
import { isLiving } from "../../../src/lib/life";
import type { MultiPolygonGeometry, PolygonGeometry } from "../geo/types";

/** Durée supposée d'une vie quand une des deux dates manque. */
export const LIFE_SPAN = 60;
/**
 * Écart toléré (km) entre le lieu et le territoire : les côtes simplifiées laissent hors des
 * formes des ports comme Istanbul, Rabat ou Monastir.
 */
export const COAST_KM = 30;

export interface FigureLike {
  wikidataId: string;
  startYear: number | null;
  endYear: number | null;
  location: [number, number] | null;
  /** Dynastie imposée par figures.csv (`null` : aucune). */
  polity?: string | null;
  /** Personnage célèbre : toujours affiché, sans dynastie hors des territoires de l'atlas. */
  famous?: string;
}

export interface TerritoryLike {
  properties: { slug: string; from: number; to: number; beyondEnd?: number };
  geometry: PolygonGeometry | MultiPolygonGeometry;
}

export interface FigureLink {
  /** Dynastie liée ; `null` : affiché sans dynastie (le Prophète, avant tout État de l'atlas). */
  slug: string | null;
  /** Années d'affichage sur la carte : de la naissance à la mort. */
  from: number;
  to: number;
}

function inRing([x, y]: [number, number], ring: number[][]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi = 0, yi = 0] = ring[i]!;
    const [xj = 0, yj = 0] = ring[j]!;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** Le point est-il dans la forme (trous compris) ? */
export function contains(
  geometry: PolygonGeometry | MultiPolygonGeometry,
  point: [number, number],
) {
  const polygons = geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
  return polygons.some(
    ([outer, ...holes]) =>
      !!outer && inRing(point, outer) && !holes.some((hole) => inRing(point, hole)),
  );
}

/** Distance approchée (km) d'un point au bord d'une forme. */
export function distanceKm(
  geometry: PolygonGeometry | MultiPolygonGeometry,
  [x, y]: [number, number],
): number {
  const polygons = geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
  const kx = 111.32 * Math.cos((y * Math.PI) / 180);
  const ky = 110.57;
  let best = Infinity;
  for (const ring of polygons.flat()) {
    for (let i = 1; i < ring.length; i++) {
      const [ax = 0, ay = 0] = ring[i - 1]!;
      const [bx = 0, by = 0] = ring[i]!;
      const [px, py] = [(x - ax) * kx, (y - ay) * ky];
      const [dx, dy] = [(bx - ax) * kx, (by - ay) * ky];
      const len = dx * dx + dy * dy;
      const k = len === 0 ? 0 : Math.max(0, Math.min(1, (px * dx + py * dy) / len));
      best = Math.min(best, Math.hypot(px - k * dx, py - k * dy));
    }
  }
  return best;
}

/**
 * Années de vie, complétées par `LIFE_SPAN` quand une date manque (jusqu'à aujourd'hui pour une
 * personne vivante) ; null sans aucune date.
 */
export function lifeSpan(f: Pick<FigureLike, "startYear" | "endYear">): [number, number] | null {
  if (f.startYear === null && f.endYear === null) return null;
  const from = f.startYear ?? f.endYear! - LIFE_SPAN;
  const now = new Date().getFullYear();
  const to = f.endYear ?? (isLiving([f.startYear, null], now) ? now : f.startYear! + LIFE_SPAN);
  return [from, to];
}

/** Dynastie liée et années d'affichage de chaque personnage situé dans l'atlas. */
export function linkFigures(
  figures: readonly FigureLike[],
  territories: readonly TerritoryLike[],
  maxYear: number,
): Map<string, FigureLink> {
  const links = new Map<string, FigureLink>();
  for (const f of figures) {
    const span = lifeSpan(f);
    if (!span || !f.location) continue;
    const [from, to] = span;
    if (f.polity !== undefined) {
      links.set(f.wikidataId, { slug: f.polity, from, to: Math.min(to, maxYear) });
      continue;
    }
    const years = [Math.round((from + to) / 2), to, from + 20];
    for (const year of years) {
      const open = territories.filter(
        (t) =>
          t.properties.from <= year &&
          year <= t.properties.to &&
          t.properties.beyondEnd === undefined,
      );
      // Dans une forme, sinon la plus proche à moins de `COAST_KM`.
      const hit =
        open.find((t) => contains(t.geometry, f.location!)) ??
        open
          .map((t) => ({ t, d: distanceKm(t.geometry, f.location!) }))
          .filter(({ d }) => d <= COAST_KM)
          .sort((a, b) => a.d - b.d)[0]?.t;
      if (hit) {
        links.set(f.wikidataId, { slug: hit.properties.slug, from, to: Math.min(to, maxYear) });
        break;
      }
    }
    // Personnage célèbre hors des territoires (résistants sous domination coloniale, Zheng He) :
    // affiché quand même, sans dynastie.
    if (f.famous && !links.has(f.wikidataId))
      links.set(f.wikidataId, { slug: null, from, to: Math.min(to, maxYear) });
  }
  return links;
}
