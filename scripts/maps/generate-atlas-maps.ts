/**
 * Génère les cartes d'illustration des atlas (portail, aperçu de l'atlas) depuis Natural Earth
 * (domaine public) : terres et graticule, cadrés sur l'emprise `frame` de chaque atlas.
 *
 *   pnpm maps:generate   # télécharge Natural Earth dans data/raw/ si besoin, écrit public/maps/*.svg
 *
 * Les SVG sont monochromes et servent de masque CSS : la couleur vient du thème de l'atlas.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { ATLASES } from "../../src/atlases/config";
import { graticulePath, projection, ringIntersects, ringPath, type Frame } from "./project";

const SOURCES = {
  // 1:110m pour le monde (léger), 1:50m pour les régions (côtes plus fines).
  world: "ne_110m_land.geojson",
  region: "ne_50m_land.geojson",
};
const BASE = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/";
const RAW = "data/raw/natural-earth";

type Geometry =
  | { type: "Polygon"; coordinates: number[][][] }
  | { type: "MultiPolygon"; coordinates: number[][][][] };

async function load(file: string): Promise<Geometry[]> {
  const path = `${RAW}/${file}`;
  if (!existsSync(path)) {
    mkdirSync(RAW, { recursive: true });
    const response = await fetch(BASE + file);
    if (!response.ok) throw new Error(`Téléchargement de ${file} : HTTP ${response.status}`);
    writeFileSync(path, await response.text());
  }
  const data = JSON.parse(readFileSync(path, "utf8")) as { features: { geometry: Geometry }[] };
  return data.features.map((f) => f.geometry);
}

function svg(frame: Frame, land: Geometry[], world: boolean): string {
  const p = projection(frame);
  const rings = land.flatMap((g) => (g.type === "Polygon" ? g.coordinates : g.coordinates.flat()));
  const landPath = rings
    .filter((ring) => ringIntersects(ring, frame))
    .map((ring) => ringPath(ring, p))
    .join("");
  const graticule = graticulePath(frame, p, world ? 30 : 10);
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${p.width} ${p.height}">`,
    `<path d="${graticule}" fill="none" stroke="#000" stroke-opacity=".35" stroke-width=".8"/>`,
    `<path d="${landPath}" fill="#000" fill-rule="evenodd"/>`,
    "</svg>",
    "",
  ].join("");
}

async function main() {
  const world = await load(SOURCES.world);
  const region = await load(SOURCES.region);
  mkdirSync("public/maps", { recursive: true });
  for (const atlas of ATLASES) {
    const isWorld = atlas.frame[2] - atlas.frame[0] >= 300;
    const out = svg(atlas.frame, isWorld ? world : region, isWorld);
    writeFileSync(`public/maps/${atlas.slug}.svg`, out);
    console.info(`public/maps/${atlas.slug}.svg — ${Math.round(out.length / 1024)} Ko`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
