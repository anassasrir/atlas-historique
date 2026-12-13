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
 * Points intermédiaires de la courbe, tronçon par tronçon (le tronçon i va de path[i] à
 * path[i + 1], extrémités exclues). Un tracé de deux points reste droit (aucun point).
 */
export function smoothLegs(path: readonly Point[], step = STEP): Point[][] {
  if (path.length < 3) return path.slice(1).map(() => []);
  return path.slice(1).map((p2, i) => {
    const p1 = path[i]!;
    // Extrémités : point fantôme dans le prolongement du premier et du dernier tronçon.
    const p0 = path[i - 1] ?? [2 * p1[0] - p2[0], 2 * p1[1] - p2[1]];
    const p3 = path[i + 2] ?? [2 * p2[0] - p1[0], 2 * p2[1] - p1[1]];
    const n = Math.max(2, Math.ceil(distance(p1, p2) / step));
    return Array.from({ length: n - 1 }, (_, k) => round(catmullRom(p0, p1, p2, p3, (k + 1) / n)));
  });
}

/**
 * Tracé lissé : passe par tous les points d'origine (arrondis au millième de degré), avec des
 * points intermédiaires sur chaque tronçon. Un tracé de deux points reste droit.
 */
export function smoothPath(path: readonly Point[], step = STEP): Point[] {
  const legs = smoothLegs(path, step);
  return [round(path[0]!), ...legs.flatMap((leg, i) => [...leg, round(path[i + 1]!)])];
}

/**
 * Tronçons d'un tracé qui passent sur terre, en ligne droite ou une fois lissés : un point
 * compte s'il est sur terre à plus de `harbour` degrés des deux extrémités du tronçon (une
 * escale est un port, parfois au fond d'un estuaire). Sert au contrôle des routes maritimes.
 */
export function legsOnLand(
  path: readonly Point[],
  onLand: (x: number, y: number) => boolean,
  harbour = 0.5,
  step = STEP,
): { leg: number; at: Point; smoothed: boolean }[] {
  const found: { leg: number; at: Point; smoothed: boolean }[] = [];
  const inland = (leg: number, [x, y]: Point) =>
    onLand(x, y) &&
    distance([x, y], path[leg]!) > harbour &&
    distance([x, y], path[leg + 1]!) > harbour;
  smoothLegs(path, step).forEach((curve, leg) => {
    const a = path[leg]!;
    const b = path[leg + 1]!;
    const chord = curve.map((_, k): Point => {
      const u = (k + 1) / (curve.length + 1);
      return round([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]);
    });
    const straight = chord.find((p) => inland(leg, p));
    if (straight) found.push({ leg, at: straight, smoothed: false });
    const smoothed = curve.find((p) => inland(leg, p));
    if (smoothed) found.push({ leg, at: smoothed, smoothed: true });
  });
  return found;
}
