/**
 * Génère les cartes d'illustration des atlas (portail, aperçu de l'atlas) depuis Natural Earth
 * (domaine public) : terres et graticule, cadrés sur l'emprise `frame` de chaque atlas.
 *
 *   pnpm maps:generate   # télécharge Natural Earth dans data/raw/ si besoin, écrit public/maps/*.svg
 *
 * Écrit aussi src/atlases/portal-area.json : l'aire de chaque atlas, régional ou religieux, sur la
 * carte du portail, tirée des territoires publiés de l'atlas (à relancer après `pnpm etl:export-map`).
 *
 * Les SVG sont monochromes et servent de masque CSS : la couleur vient du thème de l'atlas.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import mapshaper from "mapshaper";
import { format } from "prettier";
import { ATLASES, findAtlas, REGION_ENTRIES, RELIGION_ENTRIES } from "../../src/atlases/config";
import { corners, type Outline } from "../../src/lib/portal-map";
import { cellRectangles, coveredCells, lastingCells, panelSpot, worldGrid } from "./area";
import {
  graticulePath,
  linePath,
  projection,
  ringIntersects,
  ringPath,
  thin,
  type Frame,
} from "./project";

const SOURCES = {
  // 1:110m pour le monde (léger), 1:50m pour les régions (côtes plus fines).
  world: "ne_110m_land.geojson",
  region: "ne_50m_land.geojson",
  borders: "ne_50m_admin_0_boundary_lines_land.geojson",
};
const BASE = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/";
const RAW = "data/raw/natural-earth";

type Geometry =
  | { type: "Polygon"; coordinates: number[][][] }
  | { type: "MultiPolygon"; coordinates: number[][][][] };

interface Border {
  properties: Record<string, string | null>;
  geometry:
    | { type: "LineString"; coordinates: number[][] }
    | { type: "MultiLineString"; coordinates: number[][][] };
}

async function load(file: string): Promise<Geometry[]> {
  return (await features<{ geometry: Geometry }>(file)).map((f) => f.geometry);
}

async function features<T>(file: string): Promise<T[]> {
  const path = `${RAW}/${file}`;
  if (!existsSync(path)) {
    mkdirSync(RAW, { recursive: true });
    const response = await fetch(BASE + file);
    if (!response.ok) throw new Error(`Téléchargement de ${file} : HTTP ${response.status}`);
    writeFileSync(path, await response.text());
  }
  const data = JSON.parse(readFileSync(path, "utf8")) as { features: T[] };
  return data.features;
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

/** Finesse du fond du portail, en pixels pour une carte large de 1 600 pixels. */
const DETAIL = 2;

/**
 * Fond du portail : les frontières actuelles y sont évidées dans les terres, si bien que chaque
 * calque teinté par ce masque les montre. Tracé plein : frontières reconnues ; pointillé :
 * disputées ou lignes de contrôle. Le Sahara occidental suit la position de l'atlas (FCLASS_MA).
 */
function portalSvg(frame: Frame, land: Geometry[], borders: Border[]): string {
  const p = projection(frame, 1600);
  const rings = land.flatMap((g) => (g.type === "Polygon" ? g.coordinates : g.coordinates.flat()));
  const kept = borders.filter((b) => b.properties.FCLASS_MA !== "Unrecognized");
  const path = (settled: boolean) =>
    kept
      .filter((b) => b.properties.FEATURECLA!.startsWith("International") === settled)
      .flatMap(({ geometry: g }) => (g.type === "LineString" ? [g.coordinates] : g.coordinates))
      .map((line) => linePath(thin(line, p, DETAIL), p))
      .join("");
  const landPath = rings.map((ring) => ringPath(thin(ring, p, DETAIL), p)).join("");
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${p.width} ${p.height}">`,
    `<path d="${graticulePath(frame, p, 30)}" fill="none" stroke="#000" stroke-opacity=".35"/>`,
    '<mask id="b" maskUnits="userSpaceOnUse"><rect width="100%" height="100%" fill="#fff"/>',
    '<g fill="none" stroke="#000" stroke-opacity=".75" stroke-width="1.2" stroke-linejoin="round">',
    `<path d="${path(true)}"/><path d="${path(false)}" stroke-dasharray="4 3"/></g></mask>`,
    `<path d="${landPath}" fill="#000" fill-rule="evenodd" mask="url(#b)"/>`,
    "</svg>",
    "",
  ].join("");
}

type Feature = { type: "Feature"; properties: object; geometry: Geometry };

/** Terres tenues au moins deux siècles (ou encore aujourd'hui) par les États d'un atlas, en cases. */
function lastingHoldings(slug: string, start: number): Feature[] {
  const data = JSON.parse(readFileSync(`public/atlas/${slug}/territories.json`, "utf8")) as {
    features: { properties: { from: number; to: number }; geometry: Geometry }[];
  };
  const holdings = data.features.map(({ properties, geometry }) => ({
    from: properties.from,
    to: properties.to,
    rings: geometry.type === "Polygon" ? geometry.coordinates : geometry.coordinates.flat(),
  }));
  const grid = worldGrid(0.5);
  // Deux siècles : au-delà de l'étendue d'un règne ou d'une conquête sans lendemain.
  const cells = lastingCells(holdings, grid, { start, end: 2000, every: 25, minYears: 200 });
  return cellRectangles(cells, grid, 0.4).map((ring) => ({
    type: "Feature",
    properties: {},
    geometry: { type: "Polygon", coordinates: [ring] },
  }));
}

/**
 * Taille d'un encart du portail en degrés (320 px sur une carte d'environ 1 500 px de large) :
 * assez grande pour qu'il ne mange pas l'aire sur les écrans plus étroits.
 */
const PANEL_SIZE = [75, 55] as const;

/** Aire d'un atlas sur le portail : son dessin et la place de son encart. */
interface PortalArea {
  path: string;
  /** Coin nord-ouest de l'encart (longitude, latitude), à côté de l'aire. */
  panel: [number, number];
}

/**
 * Aire en un seul chemin SVG (x = longitude, y = latitude, depuis le coin nord-ouest), découpée au
 * contour de la région du portail quand il y en a un : deux régions ne se recouvrent pas.
 */
async function areaPath(
  features: Feature[],
  frame: Frame,
  minArea: number,
  outline?: Outline,
): Promise<PortalArea> {
  const clip = outline && {
    type: "FeatureCollection",
    features: [
      {
        type: "Feature",
        properties: {},
        geometry: { type: "Polygon", coordinates: [[...outline, outline[0]]] },
      },
    ],
  };
  const output = await mapshaper.applyCommands(
    (clip ? "-i clip.json name=clip -i in.json -clip clip " : "-i in.json ") +
      `-dissolve2 -filter-islands min-area=${minArea}km2 -filter-slivers min-area=${minArea}km2 ` +
      "-simplify interval=70km visvalingam weighted -clean -o out.json format=geojson precision=0.1",
    { "in.json": { type: "FeatureCollection", features }, ...(clip && { "clip.json": clip }) },
  );
  const result = JSON.parse(String(output["out.json"])) as {
    geometries?: Geometry[];
    features?: { geometry: Geometry }[];
  };
  const area = result.geometries ?? result.features!.map((f) => f.geometry);
  const [west, , , north] = frame;
  const p = {
    width: 0,
    height: 0,
    project: (lon: number, lat: number): [number, number] => [lon - west, north - lat],
  };
  const rings = area.flatMap((g) => (g.type === "Polygon" ? g.coordinates : g.coordinates.flat()));
  const grid = worldGrid(1);
  return {
    path: rings.map((ring) => ringPath(ring, p)).join(""),
    panel: panelSpot(new Set(coveredCells(rings, grid)), grid, frame, PANEL_SIZE),
  };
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
  const globe = findAtlas("mondial")!.frame;
  const portal = portalSvg(globe, region, await features<Border>(SOURCES.borders));
  writeFileSync("public/maps/portail.svg", portal);
  console.info(`public/maps/portail.svg — ${Math.round(portal.length / 1024)} Ko`);
  const areas: Record<string, PortalArea> = {};
  const land: Feature[] = region.map((geometry) => ({ type: "Feature", properties: {}, geometry }));
  for (const { slug, status, portal } of [...REGION_ENTRIES, ...RELIGION_ENTRIES]) {
    const atlas = findAtlas(slug);
    const outline = portal.frame ? (portal.outline ?? corners(portal.frame)) : undefined;
    // Atlas à venir, sans données : les terres de sa région.
    const features =
      status === "active" && atlas
        ? // Le monde musulman commence à l'hégire ; les autres, à leur premier État.
          lastingHoldings(slug, slug === "musulman" ? 625 : atlas.minYear)
        : land;
    // Le monde juif tient en un petit territoire : le seuil des îlots écartés est abaissé.
    areas[slug] = await areaPath(features, globe, slug === "juif" ? 3000 : 30000, outline);
    console.info(
      `aire ${slug} — ${Math.round(areas[slug].path.length / 1024)} Ko, encart ${areas[slug].panel.join(", ")}`,
    );
  }
  // Mis en forme comme le reste du dépôt : la CI vérifie Prettier.
  writeFileSync(
    "src/atlases/portal-area.json",
    await format(JSON.stringify(areas), { parser: "json" }),
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
