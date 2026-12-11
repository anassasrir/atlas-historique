/**
 * Relief ombré (3.6c) : le relief ombré de Natural Earth (SR_50M, domaine public, gris où le plat
 * vaut 206) devient un calque translucide, noir pour les ombres et blanc pour les versants
 * éclairés, qui assombrit ou éclaircit la couleur en dessous (terres, dynasties) quel que soit
 * le thème. Découpé en tuiles Web Mercator de 256 px : la carte ne charge que les tuiles vues.
 */

/** Valeur du terrain plat (et de la mer) dans SR_50M. */
export const RELIEF_FLAT = 206;
/** Écart au plat en dessous duquel le pixel reste transparent (bruit, mer). */
export const RELIEF_DEADBAND = 2;
/** Opacité maximale des ombres et des lumières (sur 255). */
export const SHADE_MAX = 150;
export const LIGHT_MAX = 70;
export const TILE_SIZE = 256;

/** Pixel RGBA du calque pour une valeur de gris du relief. */
export function reliefPixel(value: number): [number, number, number, number] {
  const delta = value - RELIEF_FLAT;
  if (Math.abs(delta) <= RELIEF_DEADBAND) return [0, 0, 0, 0];
  if (delta < 0) return [0, 0, 0, Math.round((-delta / RELIEF_FLAT) * SHADE_MAX)];
  return [255, 255, 255, Math.round((delta / (255 - RELIEF_FLAT)) * LIGHT_MAX)];
}

/** Latitude (degrés) d'une ordonnée Web Mercator, de 0 (nord) à 1 (sud). */
export function mercatorLat(y: number): number {
  return (Math.atan(Math.sinh(Math.PI * (1 - 2 * y))) * 180) / Math.PI;
}

/**
 * Tuile z/x/y (RGBA, TILE_SIZE²) tirée d'un relief équirectangulaire déjà ramené à la largeur
 * du monde à ce zoom (`width` = TILE_SIZE × 2^z, `height` = width / 2). Interpolation linéaire
 * entre deux lignes du relief ; `null` quand la tuile est entièrement transparente.
 */
export function reliefTile(
  relief: Uint8Array,
  width: number,
  height: number,
  z: number,
  x: number,
  y: number,
): Uint8Array | null {
  const world = TILE_SIZE * 2 ** z;
  const out = new Uint8Array(TILE_SIZE * TILE_SIZE * 4);
  let visible = false;
  for (let row = 0; row < TILE_SIZE; row++) {
    const lat = mercatorLat((y * TILE_SIZE + row + 0.5) / world);
    const source = Math.min(Math.max(((90 - lat) / 180) * height - 0.5, 0), height - 1);
    const top = Math.floor(source);
    const bottom = Math.min(top + 1, height - 1);
    const t = source - top;
    for (let col = 0; col < TILE_SIZE; col++) {
      const sx = Math.min(Math.floor(((x * TILE_SIZE + col) / world) * width), width - 1);
      const value = relief[top * width + sx]! * (1 - t) + relief[bottom * width + sx]! * t;
      const pixel = reliefPixel(Math.round(value));
      if (pixel[3] > 0) visible = true;
      out.set(pixel, (row * TILE_SIZE + col) * 4);
    }
  }
  return visible ? out : null;
}
