/**
 * Projection des cartes d'illustration : équirectangulaire, corrigée par le cosinus de la
 * latitude moyenne de l'emprise (les régions ne sont pas étirées en largeur).
 */
export type Frame = readonly [west: number, south: number, east: number, north: number];
type Ring = number[][];

export interface Projection {
  width: number;
  height: number;
  project: (lon: number, lat: number) => [number, number];
}

export function projection(frame: Frame, width = 800): Projection {
  const [west, south, east, north] = frame;
  const k = Math.cos((((south + north) / 2) * Math.PI) / 180);
  const spanX = (east - west) * k;
  const spanY = north - south;
  const height = Math.round((width * spanY) / spanX);
  const scale = width / spanX;
  return {
    width,
    height,
    project: (lon, lat) => [(lon - west) * k * scale, (north - lat) * scale],
  };
}

/** Un anneau touche-t-il l'emprise (avec une marge en degrés) ? */
export function ringIntersects(ring: Ring, frame: Frame, margin = 2): boolean {
  const [west, south, east, north] = frame;
  let minLon = Infinity;
  let maxLon = -Infinity;
  let minLat = Infinity;
  let maxLat = -Infinity;
  for (const [lon = 0, lat = 0] of ring) {
    minLon = Math.min(minLon, lon);
    maxLon = Math.max(maxLon, lon);
    minLat = Math.min(minLat, lat);
    maxLat = Math.max(maxLat, lat);
  }
  return !(
    maxLon < west - margin ||
    minLon > east + margin ||
    maxLat < south - margin ||
    minLat > north + margin
  );
}

const round = (n: number) => Math.round(n * 10) / 10;

/** Chemin SVG d'un anneau, points en pixels arrondis au dixième, doublons consécutifs retirés. */
export function ringPath(ring: Ring, p: Projection): string {
  let last = "";
  const points: string[] = [];
  for (const [lon = 0, lat = 0] of ring) {
    const [x, y] = p.project(lon, lat);
    const point = `${round(x)},${round(y)}`;
    if (point !== last) points.push(point);
    last = point;
  }
  return points.length < 3 ? "" : `M${points.join("L")}Z`;
}

/** Méridiens et parallèles tous les `step` degrés, à l'intérieur de l'emprise. */
export function graticulePath(frame: Frame, p: Projection, step: number): string {
  const [west, south, east, north] = frame;
  const parts: string[] = [];
  for (let lon = Math.ceil(west / step) * step; lon <= east; lon += step) {
    const [x1, y1] = p.project(lon, north);
    const [x2, y2] = p.project(lon, south);
    parts.push(`M${round(x1)},${round(y1)}L${round(x2)},${round(y2)}`);
  }
  for (let lat = Math.ceil(south / step) * step; lat <= north; lat += step) {
    const [x1, y1] = p.project(west, lat);
    const [x2, y2] = p.project(east, lat);
    parts.push(`M${round(x1)},${round(y1)}L${round(x2)},${round(y2)}`);
  }
  return parts.join("");
}
