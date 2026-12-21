/**
 * Limites de la carte d'un atlas : on recule jusqu'à voir toute sa zone, pas plus loin, et on ne
 * glisse pas hors d'elle. Seul l'atlas mondial montre le monde entier (son étendue).
 */
export type Extent = readonly [west: number, south: number, east: number, north: number];
export interface Size {
  width: number;
  height: number;
}

/** Largeur du monde au zoom 0, en pixels (tuiles MapLibre). */
const TILE = 512;
/** Débord permis autour de la zone : la légende et les fiches recouvrent les bords de la carte. */
const MARGIN = { share: 0.3, maxX: 400, maxY: 150 } as const;

/** Mercator : fraction du monde, du pôle nord (0) au pôle sud (1). */
const toY = (lat: number) =>
  0.5 - Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) / (2 * Math.PI);
const toLat = (y: number) => (Math.atan(Math.exp((0.5 - y) * 2 * Math.PI)) * 360) / Math.PI - 90;
const toX = (lng: number) => lng / 360 + 0.5;
const toLng = (x: number) => (x - 0.5) * 360;

/** Le point est-il dans la zone de l'atlas ? */
export function inExtent([lng, lat]: readonly [number, number], extent: Extent): boolean {
  const [west, south, east, north] = extent;
  return lng >= west && lng <= east && lat >= south && lat <= north;
}

/** Atlas régional : sa zone ne fait pas le tour du monde. */
export function isRegional([west, , east]: Extent): boolean {
  return east - west < 360;
}

const ring = (w: number, s: number, e: number, n: number) => [
  [w, s],
  [e, s],
  [e, n],
  [w, n],
  [w, s],
];

/** Tout ce qui est hors de la zone, en un polygone troué : la carte le recouvre. */
export function outsideExtent(extent: Extent) {
  const coordinates = [ring(-180, -85.05, 180, 85.05), ring(...extent)];
  return {
    type: "Feature" as const,
    properties: {},
    geometry: { type: "Polygon" as const, coordinates },
  };
}

/** Bord de la zone, tracé seul (pas le bord du monde). */
export function extentEdge(extent: Extent) {
  return {
    type: "Feature" as const,
    properties: {},
    geometry: { type: "LineString" as const, coordinates: ring(...extent) },
  };
}

/** Zoom où toute l'étendue tient dans la fenêtre, sans descendre sous `floor`. */
export function minZoomFor([west, south, east, north]: Extent, size: Size, floor: number): number {
  const fit = Math.min(
    size.width / ((toX(east) - toX(west)) * TILE),
    size.height / ((toY(south) - toY(north)) * TILE),
  );
  return Math.max(floor, Math.log2(fit));
}

/**
 * Centre ramené. Zone plus grande que la fenêtre : la vue ne la dépasse pas de plus de `margin`
 * pixels. Zone plus petite : elle se déplace librement, en restant entière à l'écran.
 */
function clamp(center: number, from: number, to: number, view: number, margin: number, px: number) {
  const atStart = from + view / 2 / px;
  const atEnd = to - view / 2 / px;
  const low = Math.min(atStart - margin / px, atEnd);
  const high = Math.max(atEnd + margin / px, atStart);
  return Math.min(high, Math.max(low, center));
}

/** Vue demandée, ramenée dans la zone de l'atlas. */
export function constrainView(
  { lng, lat, zoom }: { lng: number; lat: number; zoom: number },
  extent: Extent,
  size: Size,
  zooms: { min: number; max: number },
): { lng: number; lat: number; zoom: number } {
  const [west, south, east, north] = extent;
  const z = Math.min(zooms.max, Math.max(minZoomFor(extent, size, zooms.min), zoom));
  const px = TILE * 2 ** z;
  const marginX = Math.min(MARGIN.maxX, size.width * MARGIN.share);
  const marginY = Math.min(MARGIN.maxY, size.height * MARGIN.share);
  const x = clamp(toX(lng), toX(west), toX(east), size.width, marginX, px);
  return {
    // Au-delà de ±180°, le cadrage ne pourrait plus être relu dans l’adresse.
    lng: Math.min(180, Math.max(-180, toLng(x))),
    lat: toLat(clamp(toY(lat), toY(north), toY(south), size.height, marginY, px)),
    zoom: z,
  };
}
