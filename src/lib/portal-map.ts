/**
 * Placement des régions sur la carte du portail. L'illustration du monde est équirectangulaire :
 * une emprise en degrés donne directement des pourcentages, sans calcul de projection.
 */
export type Frame = readonly [west: number, south: number, east: number, north: number];
export type Corner = "top-left" | "top-right" | "bottom-left" | "bottom-right";

/** Point d'ancrage (longitude, latitude) et coin de l'élément posé sur ce point. */
export interface Anchor {
  at: readonly [lon: number, lat: number];
  corner: Corner;
}

const percent = (n: number) => `${Math.round(n * 1000) / 10}%`;

function shares(frame: Frame, world: Frame) {
  const [west, south, east, north] = world;
  const spanX = east - west;
  const spanY = north - south;
  return {
    left: (frame[0] - west) / spanX,
    top: (north - frame[3]) / spanY,
    width: (frame[2] - frame[0]) / spanX,
    height: (frame[3] - frame[1]) / spanY,
  };
}

/** Rectangle d'une région dans la carte. */
export function boxStyle(frame: Frame, world: Frame) {
  const { left, top, width, height } = shares(frame, world);
  return {
    left: percent(left),
    top: percent(top),
    width: percent(width),
    height: percent(height),
  };
}

/** Taille et position du masque des terres du monde, vu depuis le rectangle d'une région. */
export function maskStyle(frame: Frame, world: Frame) {
  const { left, top, width, height } = shares(frame, world);
  return {
    maskSize: `${percent(1 / width)} ${percent(1 / height)}`,
    maskPosition: `${percent(left / (1 - width))} ${percent(top / (1 - height))}`,
  };
}

export type Outline = readonly (readonly [lon: number, lat: number])[];

/** Coins d'un rectangle : contour d'une région qui n'en a pas d'autre. */
export const corners = ([west, south, east, north]: Frame): Outline => [
  [west, north],
  [east, north],
  [east, south],
  [west, south],
];

/** Sommets d'un contour, en pourcentages de l'emprise de sa région. */
export function outlinePoints(outline: Outline, frame: Frame): [x: number, y: number][] {
  const [west, south, east, north] = frame;
  const round = (n: number) => Math.round(n * 1000) / 10;
  return outline.map(([lon, lat]) => [
    round((lon - west) / (east - west)),
    round((north - lat) / (north - south)),
  ]);
}

/** Découpe d'un élément posé sur l'emprise : couleur et zone sensible suivent le contour. */
export const clipStyle = (points: readonly (readonly [number, number])[]) => ({
  clipPath: `polygon(${points.map(([x, y]) => `${x}% ${y}%`).join(", ")})`,
});

/** Position d'une étiquette ou d'un encart, relative à l'emprise `frame`. */
export function anchorStyle({ at: [lon, lat], corner }: Anchor, frame: Frame) {
  const [west, south, east, north] = frame;
  const x = (lon - west) / (east - west);
  const y = (north - lat) / (north - south);
  return {
    ...(corner.endsWith("left") ? { left: percent(x) } : { right: percent(1 - x) }),
    ...(corner.startsWith("top") ? { top: percent(y) } : { bottom: percent(1 - y) }),
  };
}

/** Rang d'empilement : la plus petite région passe devant quand deux rectangles se chevauchent. */
export function stackOrder(frames: readonly Frame[]): number[] {
  const area = ([west, south, east, north]: Frame) => (east - west) * (north - south);
  const sorted = [...frames].sort((a, b) => area(b) - area(a));
  return frames.map((frame) => sorted.indexOf(frame) + 1);
}
