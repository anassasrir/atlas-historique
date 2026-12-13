/**
 * Tracés courbes des routes commerciales : une spline de Catmull-Rom centripète passe par chaque
 * étape et chaque point de passage, sans boucle ni dépassement marqué (paramètre α = 0,5), au
 * lieu de segments droits qui donnaient un aspect de règle au voyage.
 */
type Point = [number, number];

/** Pas d'échantillonnage visé (degrés) : environ un point tous les 40 km. */
const STEP = 0.35;

const distance = (a: Point, b: Point) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const round = (p: Point): Point => [Math.round(p[0] * 1000) / 1000, Math.round(p[1] * 1000) / 1000];

/** Point de la spline entre p1 et p2 (paramètre u de 0 à 1), voisins p0 et p3. */
function catmullRom(p0: Point, p1: Point, p2: Point, p3: Point, u: number): Point {
  // Nœuds centripètes : t(i+1) = t(i) + |p(i+1) - p(i)|^0,5 (jamais nuls).
  const knot = (a: Point, b: Point) => Math.max(Math.sqrt(distance(a, b)), 1e-6);
  const t0 = 0;
  const t1 = t0 + knot(p0, p1);
  const t2 = t1 + knot(p1, p2);
  const t3 = t2 + knot(p2, p3);
  const t = t1 + (t2 - t1) * u;
  const lerp = (a: Point, b: Point, ta: number, tb: number): Point => {
    const w = (t - ta) / (tb - ta);
    return [a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w];
  };
  const a1 = lerp(p0, p1, t0, t1);
  const a2 = lerp(p1, p2, t1, t2);
  const a3 = lerp(p2, p3, t2, t3);
  const b1 = lerp(a1, a2, t0, t2);
  const b2 = lerp(a2, a3, t1, t3);
  return lerp(b1, b2, t1, t2);
}

/**
 * Tracé lissé : passe par tous les points d'origine (arrondis au millième de degré), avec des
 * points intermédiaires sur chaque tronçon. Un tracé de deux points reste droit.
 */
export function smoothPath(path: readonly Point[], step = STEP): Point[] {
  if (path.length < 3) return path.map(round);
  const out: Point[] = [round(path[0]!)];
  for (let i = 0; i < path.length - 1; i++) {
    const p1 = path[i]!;
    const p2 = path[i + 1]!;
    // Extrémités : point fantôme dans le prolongement du premier et du dernier tronçon.
    const p0 = path[i - 1] ?? [2 * p1[0] - p2[0], 2 * p1[1] - p2[1]];
    const p3 = path[i + 2] ?? [2 * p2[0] - p1[0], 2 * p2[1] - p1[1]];
    const n = Math.max(2, Math.ceil(distance(p1, p2) / step));
    for (let k = 1; k < n; k++) out.push(round(catmullRom(p0, p1, p2, p3, k / n)));
    out.push(round(p2));
  }
  return out;
}
