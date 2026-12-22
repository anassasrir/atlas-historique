/**
 * Territoires découpés au cadre d'un atlas : dans l'atlas européen, l'Empire britannique ou
 * l'Empire russe s'arrêtent au cadre au lieu de couvrir le monde entier (plan 2026-12-18).
 *
 * Chaque anneau est découpé seul par le rectangle (Sutherland-Hodgman) : pas de topologie
 * partagée, donc aucun point ajouté aux croisements de formes superposées (Saint-Empire d'une
 * année sur l'autre), comme le ferait mapshaper. Les formes entièrement dans le cadre sont
 * rendues telles quelles.
 */
import mapshaper from "mapshaper";

type Box = readonly [number, number, number, number];
type Position = [number, number];
type Ring = Position[];
type Area =
  { type: "Polygon"; coordinates: Ring[] } | { type: "MultiPolygon"; coordinates: Ring[][] };

/** Découpe d'un anneau fermé par le rectangle ; null s'il ne reste pas de surface. */
export function clipRing(ring: Ring, [west, south, east, north]: Box): Ring | null {
  const edges: [(p: Position) => boolean, (a: Position, b: Position) => Position][] = [
    [(p) => p[0] >= west, (a, b) => at(a, b, 0, west)],
    [(p) => p[0] <= east, (a, b) => at(a, b, 0, east)],
    [(p) => p[1] >= south, (a, b) => at(a, b, 1, south)],
    [(p) => p[1] <= north, (a, b) => at(a, b, 1, north)],
  ];
  // Anneau ouvert pendant le découpage (dernier point = premier point retiré).
  let points = ring.slice(0, -1);
  for (const [keep, cross] of edges) {
    const input = points;
    points = [];
    for (let i = 0; i < input.length; i++) {
      const current = input[i]!;
      const previous = input[(i + input.length - 1) % input.length]!;
      if (keep(current)) {
        if (!keep(previous)) points.push(cross(previous, current));
        points.push(current);
      } else if (keep(previous)) points.push(cross(previous, current));
    }
    if (points.length === 0) return null;
  }
  return points.length >= 3 ? [...points, points[0]!] : null;
}

/** Point du segment [a, b] où la coordonnée `axis` vaut `value`. */
function at(a: Position, b: Position, axis: 0 | 1, value: number): Position {
  const t = (value - a[axis]) / (b[axis] - a[axis]);
  const p: Position = [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])];
  p[axis] = value;
  return p;
}

const inside = (rings: Ring[], [west, south, east, north]: Box) =>
  rings.every((r) => r.every(([x, y]) => x >= west && x <= east && y >= south && y <= north));

/** Polygone découpé : extérieur et trous découpés un à un ; null si l'extérieur disparaît. */
function clipPolygon(rings: Ring[], box: Box): Ring[] | null {
  if (inside(rings, box)) return rings;
  const outer = clipRing(rings[0]!, box);
  if (!outer) return null;
  return [
    outer,
    ...rings.slice(1).flatMap((hole) => {
      const clipped = clipRing(hole, box);
      return clipped ? [clipped] : [];
    }),
  ];
}

export function clipToBox<T extends { geometry: Area }>(features: readonly T[], box: Box): T[] {
  const out: T[] = [];
  for (const feature of features) {
    const g = feature.geometry;
    const polygons = (g.type === "Polygon" ? [g.coordinates] : g.coordinates)
      .map((rings) => clipPolygon(rings, box))
      .filter((p): p is Ring[] => p !== null);
    if (polygons.length === 0) continue;
    const unchanged =
      g.type === "Polygon"
        ? polygons[0] === g.coordinates
        : polygons.every((p, i) => p === g.coordinates[i]);
    if (unchanged && polygons.length === (g.type === "Polygon" ? 1 : g.coordinates.length))
      out.push(feature);
    else
      out.push({
        ...feature,
        geometry:
          polygons.length === 1
            ? { type: "Polygon", coordinates: polygons[0]! }
            : { type: "MultiPolygon", coordinates: polygons },
      });
  }
  return out;
}

/**
 * Parties d'un cadre retirées des formes (réglage `outside` : Levant, Arabie, Europe du Sud pour
 * l'atlas africain), avec mapshaper : un rectangle à soustraire n'est pas un découpage convexe.
 * Les formes entièrement retirées disparaissent ; les propriétés sont gardées.
 */
export async function eraseBoxes<T extends { geometry: Area }>(
  features: readonly T[],
  boxes: readonly Box[],
): Promise<T[]> {
  if (features.length === 0 || boxes.length === 0) return [...features];
  const erase = boxes.map((b) => `-erase bbox=${b.join(",")}`).join(" ");
  const output = await mapshaper.applyCommands(`-i in.json ${erase} -o out.json`, {
    "in.json": {
      type: "FeatureCollection",
      features: features.map((feature) => ({ type: "Feature", ...feature })),
    },
  });
  return (JSON.parse(String(output["out.json"])) as { features: T[] }).features;
}
