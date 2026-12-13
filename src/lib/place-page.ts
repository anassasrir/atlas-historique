/**
 * Pages des batailles et des lieux (étape 4c) : calculs faits au build à partir des fichiers de la
 * carte (décision 0007). Qui tenait un lieu une année donnée, et la succession des pouvoirs qui
 * l'ont tenu, se lisent dans les formes datées des dynasties.
 */
import {
  bbox,
  contains,
  geometryArea,
  type Geometry,
  type Position,
  type TerritoryFeature,
} from "./dynasty-page";

const boxes = new WeakMap<Geometry, [number, number, number, number]>();

/** Point dans une forme, avec un premier tri par rectangle englobant (mis en cache). */
function within(g: Geometry, [x, y]: Position): boolean {
  let box = boxes.get(g);
  if (!box) boxes.set(g, (box = bbox(g)));
  return x >= box[0] && x <= box[2] && y >= box[1] && y <= box[3] && contains(g, [x, y]);
}

/**
 * Dynastie qui tient un point une année donnée : la plus petite forme qui le contient (une forme
 * incluse dans une autre est dessinée au-dessus sur la carte). `null` hors de tout État de l'atlas.
 */
export function ruledAt(
  features: readonly TerritoryFeature[],
  at: Position,
  year: number,
): string | null {
  let best: string | null = null;
  let bestArea = Infinity;
  for (const f of features) {
    if (f.properties.from > year || year > f.properties.to) continue;
    if (!within(f.geometry, at)) continue;
    const area = geometryArea(f.geometry);
    if (area < bestArea) [best, bestArea] = [f.properties.slug, area];
  }
  return best;
}

/** Période où une dynastie tient un lieu : [slug, début, fin]. */
export type Holding = [string, number, number];

/**
 * Succession des pouvoirs qui ont tenu un lieu : pour chaque forme qui le contient, la dynastie
 * de plus petite forme à cette date, puis les périodes contiguës d'une même dynastie fusionnées.
 */
export function holders(features: readonly TerritoryFeature[], at: Position): Holding[] {
  const bounds = new Set<number>();
  for (const f of features) {
    if (!within(f.geometry, at)) continue;
    bounds.add(f.properties.from);
    bounds.add(f.properties.to + 1);
  }
  const years = [...bounds].sort((a, b) => a - b);
  const result: Holding[] = [];
  for (let i = 0; i < years.length - 1; i++) {
    const from = years[i]!;
    const to = years[i + 1]! - 1;
    const slug = ruledAt(features, at, from);
    if (slug === null) continue;
    const last = result.at(-1);
    if (last && last[0] === slug && last[2] === from - 1) last[2] = to;
    else result.push([slug, from, to]);
  }
  return result;
}

/** Distance en kilomètres entre deux points (haversine). */
export function distanceKm([lon1, lat1]: Position, [lon2, lat2]: Position): number {
  const rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad;
  const dLon = (lon2 - lon1) * rad;
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

/** Éléments à moins de `km` d'un point, du plus proche au plus lointain. */
export function nearby<T extends { at: Position }>(
  items: readonly T[],
  at: Position,
  km: number,
): T[] {
  return items
    .map((item) => [item, distanceKm(item.at, at)] as const)
    .filter(([, d]) => d <= km)
    .sort((a, b) => a[1] - b[1])
    .map(([item]) => item);
}
