/**
 * Tuiles du relief ombré (3.6c), versionnées dans public/atlas/relief/{z}/{x}/{y}.webp.
 *
 *   pnpm etl:relief   # Natural Earth SR_50M (domaine public) → tuiles z1 à z4
 *
 * À relancer seulement si la source ou le rendu (scripts/etl/map/relief.ts) change.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import sharp from "sharp";
import { reliefTile, TILE_SIZE } from "./map/relief";

const DIR = "data/raw/natural-earth/sr";
const TIF = `${DIR}/SR_50M.tif`;
const ZIP_URL = "https://naciscdn.org/naturalearth/50m/raster/SR_50M.zip";
const OUT = "public/atlas/relief";
/** Zooms produits : au-delà de 4, la carte agrandit les tuiles du zoom 4 (proche de la résolution de la source). */
const ZOOMS = [1, 2, 3, 4];

async function source() {
  if (existsSync(TIF)) return;
  mkdirSync(DIR, { recursive: true });
  const response = await fetch(ZIP_URL, {
    headers: { "User-Agent": "historical-atlas-etl/0.2 (open data pipeline)" },
  });
  if (!response.ok) throw new Error(`Natural Earth : HTTP ${response.status}`);
  const zip = `${DIR}/SR_50M.zip`;
  writeFileSync(zip, Buffer.from(await response.arrayBuffer()));
  execFileSync("unzip", ["-o", "-q", zip, "-d", DIR]);
}

async function main() {
  await source();
  rmSync(OUT, { recursive: true, force: true });
  const empty = new Uint8Array(TILE_SIZE * TILE_SIZE * 4);
  let files = 0;
  let bytes = 0;
  for (const z of ZOOMS) {
    const width = TILE_SIZE * 2 ** z;
    const height = width / 2;
    // Relief ramené à la largeur du monde à ce zoom (lissé, sans crénelage).
    const relief = new Uint8Array(
      await sharp(TIF, { limitInputPixels: false })
        .greyscale()
        .resize(width, height, { fit: "fill", kernel: "lanczos3" })
        .raw()
        .toBuffer(),
    );
    for (let x = 0; x < 2 ** z; x++)
      for (let y = 0; y < 2 ** z; y++) {
        // Tuile vide (mer, plaines) écrite aussi : la carte ne reçoit jamais de 404.
        const tile = reliefTile(relief, width, height, z, x, y) ?? empty;
        // Opacité sans perte : compressée, elle varie d’une tuile à l’autre (bords visibles).
        const webp = await sharp(Buffer.from(tile), {
          raw: { width: TILE_SIZE, height: TILE_SIZE, channels: 4 },
        })
          .webp({ quality: 80, alphaQuality: 100 })
          .toBuffer();
        mkdirSync(`${OUT}/${z}/${x}`, { recursive: true });
        writeFileSync(`${OUT}/${z}/${x}/${y}.webp`, webp);
        files++;
        bytes += webp.length;
      }
    console.info(`zoom ${z} : ${files} tuiles au total, ${Math.round(bytes / 1024)} Ko`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
