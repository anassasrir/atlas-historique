/**
 * Voisins des dynasties de l'atlas : États de Cliopatria absents de la liste (Empire byzantin,
 * Francs, Tang, royaumes indiens…), affichés en gris pour le contexte (étape 3).
 *
 * On garde une forme si elle est proche dans l'espace et dans le temps d'un territoire de l'atlas,
 * et assez grande : les petits États lointains (royaumes gallois, principautés allemandes)
 * alourdiraient la carte sans éclairer l'histoire de l'atlas.
 */
import type { ClioFeature } from "./cliopatria";
import type { MultiPolygonGeometry, PolygonGeometry } from "./types";

export type Box = [number, number, number, number];

export function bbox(geometry: PolygonGeometry | MultiPolygonGeometry): Box {
  const box: Box = [Infinity, Infinity, -Infinity, -Infinity];
  const rings = geometry.type === "Polygon" ? geometry.coordinates : geometry.coordinates.flat();
  for (const ring of rings)
    for (const [x = 0, y = 0] of ring) {
      box[0] = Math.min(box[0], x);
      box[1] = Math.min(box[1], y);
      box[2] = Math.max(box[2], x);
      box[3] = Math.max(box[3], y);
    }
  return box;
}

export function boxesNear(a: Box, b: Box, margin: number): boolean {
  return !(
    a[0] > b[2] + margin ||
    a[2] < b[0] - margin ||
    a[1] > b[3] + margin ||
    a[3] < b[1] - margin
  );
}

export interface Neighbour {
  type: "Feature";
  properties: { name: string; wikidata: string | null; from: number; to: number };
  geometry: PolygonGeometry | MultiPolygonGeometry;
}

export interface NeighbourOptions {
  /** Première année gardée (début de l'atlas). */
  minYear: number;
  /** Marge en degrés autour des territoires de l'atlas. */
  margin: number;
  /** Surface minimale en km² (propriété `Area` de Cliopatria). */
  minAreaKm2: number;
}

/**
 * Formes `POLITY` de Cliopatria qui ne sont pas déjà des territoires de l'atlas (`ownNames` :
 * noms Cliopatria rattachés à une dynastie), proches d'un territoire de l'atlas la même période.
 */
export function selectNeighbours(
  features: readonly (ClioFeature & { properties: { Area?: number } })[],
  atlas: readonly { box: Box; from: number; to: number }[],
  ownNames: ReadonlySet<string>,
  { minYear, margin, minAreaKm2 }: NeighbourOptions,
): Neighbour[] {
  const out: Neighbour[] = [];
  for (const { properties: p, geometry } of features) {
    if (p.Type !== "POLITY" || !geometry || p.ToYear < minYear || ownNames.has(p.Name)) continue;
    if ((p.Area ?? 0) < minAreaKm2) continue;
    const from = Math.max(p.FromYear, minYear);
    const box = bbox(geometry);
    const near = atlas.some(
      (t) => t.from <= p.ToYear && t.to >= from && boxesNear(box, t.box, margin),
    );
    if (!near) continue;
    const wikidata = /Q\d+/.exec(p.Wikidata ?? "")?.[0] ?? null;
    out.push({
      type: "Feature",
      properties: { name: p.Name.replace(/^\(|\)$/g, ""), wikidata, from, to: p.ToYear },
      geometry,
    });
  }
  return out;
}

/** Siècles (année de début : 600, 700…) couverts par l'intervalle `[from, to]`. */
export function centuriesOf(from: number, to: number): number[] {
  const out: number[] = [];
  for (let c = Math.floor(from / 100) * 100; c <= to; c += 100) out.push(c);
  return out;
}

/** Répartit des formes datées par siècle ; une forme à cheval sur deux siècles va dans les deux. */
export function byCentury<T extends { properties: { from: number; to: number } }>(
  features: readonly T[],
): Map<number, T[]> {
  const out = new Map<number, T[]>();
  for (const feature of features)
    for (const c of centuriesOf(feature.properties.from, feature.properties.to)) {
      const list = out.get(c);
      if (list) list.push(feature);
      else out.set(c, [feature]);
    }
  return out;
}

/**
 * Sépare les États « compacts » (toutes leurs formes tiennent dans `maxDegrees` de côté : Israël,
 * Liban, Chypre) des grands ensembles (empires coloniaux), regroupés par nom.
 */
export function partitionByExtent<T extends Pick<Neighbour, "properties" | "geometry">>(
  features: readonly T[],
  maxDegrees: number,
): { compact: T[]; wide: T[] } {
  const wideNames = new Set<string>();
  for (const f of features) {
    const [west, south, east, north] = bbox(f.geometry);
    if (east - west > maxDegrees || north - south > maxDegrees) wideNames.add(f.properties.name);
  }
  return {
    compact: features.filter((f) => !wideNames.has(f.properties.name)),
    wide: features.filter((f) => wideNames.has(f.properties.name)),
  };
}

/**
 * Coupe les tranches à cheval sur `year` : la partie d'avant finit en `year - 1`, celle d'après
 * commence en `year`. Sert à échantillonner les voisins par décennie avant `year` et à garder les
 * intervalles exacts de Cliopatria ensuite.
 */
export function splitAt<T extends { properties: { from: number; to: number } }>(
  features: readonly T[],
  year: number,
): { before: T[]; after: T[] } {
  const before: T[] = [];
  const after: T[] = [];
  const at = (f: T, from: number, to: number): T => ({
    ...f,
    properties: { ...f.properties, from, to },
  });
  for (const f of features) {
    const { from, to } = f.properties;
    if (to < year) before.push(f);
    else if (from >= year) after.push(f);
    else {
      before.push(at(f, from, year - 1));
      after.push(at(f, year, to));
    }
  }
  return { before, after };
}

/**
 * Une forme par État et par pas de temps (10 ans) : les tranches de Cliopatria durent parfois
 * moins de 5 ans (XIXe siècle), une précision inutile pour un contexte en gris. Chaque État garde
 * la tranche en vigueur au début de chaque pas, prolongée jusqu'au pas suivant (sans combler un
 * trou où l'État n'existe pas).
 */
export function sampleSlices<T extends { properties: { name: string; from: number; to: number } }>(
  features: readonly T[],
  step: number,
): T[] {
  const byName = new Map<string, T[]>();
  for (const f of features) {
    const list = byName.get(f.properties.name);
    if (list) list.push(f);
    else byName.set(f.properties.name, [f]);
  }
  const out: T[] = [];
  for (const slices of byName.values()) {
    slices.sort((a, b) => a.properties.from - b.properties.from);
    const start = slices[0]!.properties.from;
    const end = Math.max(...slices.map((s) => s.properties.to));
    const marks = [start];
    for (let m = Math.ceil((start + 1) / step) * step; m <= end; m += step) marks.push(m);
    let current: { slice: T; from: number; to: number } | null = null;
    marks.forEach((mark, i) => {
      const slice = slices.find((s) => s.properties.from <= mark && mark <= s.properties.to);
      const next = (marks[i + 1] ?? end + 1) - 1;
      // Prolongée jusqu'au pas suivant si l'État existe sans interruption, sinon jusqu'à sa fin.
      const continuous = (to: number) =>
        slices.some((s) => s.properties.from <= to + 1 && to + 1 <= s.properties.to);
      const until = !slice
        ? mark
        : continuous(slice.properties.to)
          ? next
          : Math.min(next, slice.properties.to);
      if (slice && current?.slice === slice) {
        current.to = until;
        return;
      }
      if (current)
        out.push({
          ...current.slice,
          properties: { ...current.slice.properties, from: current.from, to: current.to },
        });
      current = slice ? { slice, from: mark, to: until } : null;
    });
    if (current) {
      const c = current as { slice: T; from: number; to: number };
      out.push({ ...c.slice, properties: { ...c.slice.properties, from: c.from, to: c.to } });
    }
  }
  return out;
}
