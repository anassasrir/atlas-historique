/**
 * Noms écrits sur la carte (étape 3.6) : dynasties, voisins, repères nommés et mers, en HTML par-dessus la carte
 * (polices du site, arabe et sens de lecture gérés par le navigateur). Un nom n'est écrit que s'il
 * tient dans son territoire au zoom courant, et deux noms ne se chevauchent pas.
 */

/** Pixels par degré de longitude à un zoom donné (tuiles de 512 px). */
export const pxPerDegree = (zoom: number) => (512 * 2 ** zoom) / 360;

export interface LabelCandidate {
  key: string;
  /** Position à l'écran (centre du nom), en pixels. */
  x: number;
  y: number;
  /** Lignes du nom (la seconde, facultative, en plus petit). */
  lines: string[];
  /** Rayon du cercle inscrit à l'écran ; 0 pour un nom sans territoire (mer). */
  radius: number;
  /** Plus grand d'abord en cas de chevauchement. */
  priority: number;
  /**
   * Repère nommé (`point`) : nom écrit sous le rond, sans territoire ; repère à zone reconstituée
   * (`zone`) : nom seul au centre de la zone, sans rond ; personnage célèbre (`figure`) : nom sous
   * son médaillon.
   */
  kind: "polity" | "neighbour" | "point" | "zone" | "sea" | "figure";
}

export interface PlacedLabel extends LabelCandidate {
  size: number;
}

/** Largeur approximative d'un texte en capitales grasses (Inter, IBM Plex Sans Arabic), en pixels. */
export const textWidth = (text: string, size: number) => text.length * size * 0.68;

/** Taille de police selon le rayon du territoire : de 10 à 18 px. */
export const labelSize = (radius: number, kind: LabelCandidate["kind"]) =>
  kind === "sea"
    ? 12
    : kind === "point" || kind === "zone" || kind === "figure"
      ? 11
      : Math.round(Math.min(18, Math.max(10, radius / 4)));

/** Zoom à partir duquel le nom des personnages célèbres est écrit sous leur médaillon. */
export const FAMOUS_LABEL_ZOOM = 3;

/** Plus petit rayon (px) pour écrire le nom d'un territoire. */
export const MIN_RADIUS = 12;
/** Un nom peut dépasser son cercle inscrit (territoires allongés) jusqu'à ce facteur. */
export const MAX_OVERFLOW = 4.5;

/** Rectangle à l'écran [gauche, haut, droite, bas], en pixels. */
export type Box = [number, number, number, number];
const intersects = (a: Box, b: Box) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];

/**
 * Noms à écrire : ceux qui tiennent dans leur territoire et dans la carte, sans chevauchement
 * entre eux ni avec les encarts posés sur la carte (légende), les plus prioritaires d'abord. Une
 * même clé peut proposer plusieurs places (zone : centre, puis sièges) : la première qui tient.
 */
export function placeLabels(
  candidates: readonly LabelCandidate[],
  width: number,
  height: number,
  obstacles: readonly Box[] = [],
): PlacedLabel[] {
  const placed: (PlacedLabel & { box: Box })[] = [];
  for (const c of [...candidates].sort((a, b) => b.priority - a.priority)) {
    if (placed.some((p) => p.key === c.key)) continue;
    const size = labelSize(c.radius, c.kind);
    const w = Math.max(...c.lines.map((l, i) => textWidth(l, i === 0 ? size : size * 0.75)));
    const h = size * 1.3 * c.lines.length;
    const free = c.kind === "sea" || c.kind === "point" || c.kind === "zone" || c.kind === "figure";
    if (!free && (c.radius < MIN_RADIUS || w > c.radius * MAX_OVERFLOW)) continue;
    const box: Box = [c.x - w / 2, c.y - h / 2, c.x + w / 2, c.y + h / 2];
    if (box[0] < 0 || box[1] < 0 || box[2] > width || box[3] > height) continue;
    const overlaps =
      obstacles.some((o) => intersects(box, o)) || placed.some((p) => intersects(box, p.box));
    if (!overlaps) placed.push({ ...c, size, box });
  }
  return placed.map(({ box: _box, ...label }) => {
    void _box;
    return label;
  });
}

/** Vue de la carte (sans rotation ni inclinaison) : zoom, centre et taille en pixels. */
export interface Camera {
  zoom: number;
  center: [number, number];
  width: number;
  height: number;
}

/** Position à l'écran d'un point (longitude, latitude) : projection Web Mercator de MapLibre. */
export function projectPoint([lon, lat]: readonly [number, number], camera: Camera) {
  const size = 512 * 2 ** camera.zoom;
  const world = (lng: number, la: number) => {
    const clamped = Math.max(-85.0511, Math.min(85.0511, la));
    const sin = Math.sin((clamped * Math.PI) / 180);
    return [
      ((lng + 180) / 360) * size,
      (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * size,
    ] as const;
  };
  const [px, py] = world(lon, lat);
  const [cx, cy] = world(...camera.center);
  return { x: px - cx + camera.width / 2, y: py - cy + camera.height / 2 };
}
