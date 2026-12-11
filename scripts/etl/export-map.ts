/**
 * Données statiques de la carte, versionnées dans public/atlas/ et servies par le CDN de Vercel.
 *
 *   pnpm etl:export-map   # data/build/{territories,neighbours}.geojson, polities.json, polity-points.json + Natural Earth → public/atlas/
 *
 * Même entrée que le seed : la carte et la base décrivent les mêmes territoires.
 */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { byCentury, centuriesOf } from "./geo/neighbours";
import { mapLand, mapNeighbours, mapPoints, mapPolities, mapTerritories } from "./map/export";

/** Début de l'atlas du monde musulman. */
const MIN_YEAR = 610;
const LAND = "data/raw/natural-earth/ne_50m_land.geojson";
const LAND_URL =
  "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_land.geojson";

async function landFeatures() {
  if (!existsSync(LAND)) {
    mkdirSync("data/raw/natural-earth", { recursive: true });
    const response = await fetch(LAND_URL);
    if (!response.ok) throw new Error(`Natural Earth : HTTP ${response.status}`);
    writeFileSync(LAND, await response.text());
  }
  return JSON.parse(readFileSync(LAND, "utf8")).features;
}

function write(path: string, data: unknown) {
  const text = JSON.stringify(data);
  writeFileSync(path, text);
  const kb = (n: number) => `${Math.round(n / 1024)} Ko`;
  console.info(`${path} : ${kb(text.length)} (${kb(gzipSync(text).length)} compressé)`);
}

async function main() {
  const territories = JSON.parse(readFileSync("data/build/territories.geojson", "utf8"));
  mkdirSync("public/atlas/musulman", { recursive: true });
  write("public/atlas/musulman/territories.json", mapTerritories(territories.features));
  const polities = JSON.parse(readFileSync("data/build/polities.json", "utf8"));
  // Emblèmes (armoiries ou drapeau Commons) affichés dans l'infobulle.
  const { media } = JSON.parse(readFileSync("data/build/wikipedia.json", "utf8"));
  write("public/atlas/musulman/polities.json", mapPolities(polities, media));
  const points = JSON.parse(readFileSync("data/build/polity-points.json", "utf8"));
  write("public/atlas/musulman/points.json", mapPoints(points));
  write("public/atlas/land.json", mapLand(await landFeatures()));

  // Voisins en gris : un fichier par siècle, chargé à la demande par la carte.
  const neighbours = JSON.parse(readFileSync("data/build/neighbours.geojson", "utf8"));
  const chunks = byCentury(neighbours.features as Parameters<typeof mapNeighbours>[0]);
  const dir = "public/atlas/musulman/neighbours";
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  for (const c of centuriesOf(MIN_YEAR, new Date().getUTCFullYear()))
    write(`${dir}/${c}.json`, mapNeighbours(chunks.get(c) ?? []));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
