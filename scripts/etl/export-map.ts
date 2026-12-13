/**
 * Données statiques de la carte, versionnées dans public/atlas/ et servies par le CDN de Vercel.
 *
 *   pnpm etl:export-map   # data/build/{territories,neighbours}.geojson, polities.json, polity-points.json,
 *                         #   graph.json, wikipedia.json + Natural Earth (terres, frontières
 *                         #   actuelles) → public/atlas/
 *                         #   (territoires, dynasties, détails, panneau et calques par langue,
 *                         #   voisins) ; + data/curated/{trade-routes,sources}.yaml (3.4)
 *
 * Même entrée que le seed : la carte et la base décrivent les mêmes territoires.
 */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import type { Localized } from "../../src/db/schema";
import { byCentury, centuriesOf } from "./geo/neighbours";
import { LOCALES, mapDetails } from "./map/details";
import { linkFigures } from "./map/figures";
import { mapFamous, readContemporaries } from "./map/famous";
import { mapContested, readContestedZones } from "./map/contested";
import { mapImages } from "./map/images";
import { mapLayers } from "./map/layers";
import { fillFrenchNames } from "./map/names";
import { mapPanel } from "./map/panel";
import { downloadLocked, type LockedSource } from "./lib/download";
import { readSources } from "./sources";
import { readTradeRoutes } from "./trade-routes";
import {
  mapBorders,
  mapLand,
  mapNeighbours,
  mapPoints,
  mapZones,
  mapPolities,
  mapTerritories,
} from "./map/export";

/** Introductions Wikipédia des personnages célèbres (etl:fetch-wikipedia). */
const FAMOUS_INTROS = "data/build/famous-intros.json";
/** Début de l'atlas du monde musulman. */
const MIN_YEAR = 610;
const NATURAL_EARTH =
  "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson";

/** Couche Natural Earth (domaine public), téléchargée une fois dans data/raw/natural-earth/. */
async function naturalEarth(name: string) {
  const path = `data/raw/natural-earth/${name}.geojson`;
  if (!existsSync(path)) {
    mkdirSync("data/raw/natural-earth", { recursive: true });
    const response = await fetch(`${NATURAL_EARTH}/${name}.geojson`, {
      headers: { "User-Agent": "historical-atlas-etl/0.2 (open data pipeline)" },
    });
    if (!response.ok) throw new Error(`Natural Earth : HTTP ${response.status}`);
    writeFileSync(path, await response.text());
  }
  return JSON.parse(readFileSync(path, "utf8")).features;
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
  const { media, texts, participants } = JSON.parse(
    readFileSync("data/build/wikipedia.json", "utf8"),
  );
  write("public/atlas/musulman/polities.json", mapPolities(polities, media));
  // Infobulle : résumé court, lien Wikipédia et souverains, un fichier par langue (3.3).
  const graph = JSON.parse(readFileSync("data/build/graph.json", "utf8"));
  // Batailles nommées seulement en anglais : nom français par règles fixes (« Siège de… »).
  console.info(`noms français déduits de l'anglais : ${fillFrenchNames(graph.entities)}`);
  const maxYear = new Date().getUTCFullYear();
  // Personnages : dynastie du territoire où se trouve leur lieu principal (plan 2026-12-13).
  const figureLinks = linkFigures(
    graph.entities.filter((e: { notability?: number }) => e.notability !== undefined),
    territories.features,
    maxYear,
  );
  console.info(`personnages situés : ${figureLinks.size}`);
  for (const locale of LOCALES)
    write(
      `public/atlas/musulman/details.${locale}.json`,
      mapDetails(polities, texts, graph, locale),
    );
  // Panneau latéral : introduction, capitales et batailles, chargé au premier clic (3.6b).
  for (const locale of LOCALES)
    write(
      `public/atlas/musulman/panel.${locale}.json`,
      mapPanel(polities, texts, graph, locale, media, participants, figureLinks),
    );
  // Calques : batailles, capitales, monuments et routes commerciales (3.4).
  const sources = readSources(readFileSync("data/curated/sources.yaml", "utf8"));
  const routes = readTradeRoutes(
    readFileSync("data/curated/trade-routes.yaml", "utf8"),
    new Set(sources.map((s) => s.slug)),
  );
  const layers = {
    graph,
    polities,
    participants,
    routes,
    sources,
    maxYear,
    figureLinks,
  };
  const published = new Set<string>();
  for (const locale of LOCALES) {
    const data = mapLayers(layers, locale);
    for (const list of [data.figures, data.battles, data.cities, data.monuments])
      for (const item of list) published.add(item.id);
    write(`public/atlas/musulman/layers.${locale}.json`, data);
  }
  // Illustrations des pages d'entités : portrait, illustration de bataille, photo de lieu.
  write("public/atlas/musulman/images.json", mapImages(graph.entities, media, published));
  // Personnages célèbres : biographie, œuvres et contemporain, chargés à la première fiche.
  const intros = existsSync(FAMOUS_INTROS) ? JSON.parse(readFileSync(FAMOUS_INTROS, "utf8")) : {};
  const contemporaries = readContemporaries(
    readFileSync("data/curated/world-contemporaries.csv", "utf8"),
  );
  for (const locale of LOCALES)
    write(
      `public/atlas/musulman/famous.${locale}.json`,
      mapFamous(graph.entities, intros, contemporaries, locale),
    );
  const points = JSON.parse(readFileSync("data/build/polity-points.json", "utf8"));
  // Nom corrigé de la dynastie sur son repère (AV-3-029).
  const polityNames = new Map(
    (polities as { slug: string; name: Localized }[]).map((p) => [p.slug, p.name]),
  );
  write("public/atlas/musulman/points.json", mapPoints(points, sources, polityNames));
  // Zones reconstituées autour des sièges des repères nommés (décision 0006).
  const zones = JSON.parse(readFileSync("data/build/zones.geojson", "utf8"));
  write(
    "public/atlas/musulman/zones.json",
    mapZones(zones.features, points, sources, territories.features, polityNames),
  );
  // Zones contestées contemporaines (décision 0005) : Natural Earth figé, hachurées sur la carte.
  const lock = JSON.parse(readFileSync("data/sources.lock.json", "utf8")) as Record<
    string,
    LockedSource
  >;
  const disputed = JSON.parse(
    new TextDecoder().decode(
      await downloadLocked(lock.naturalEarthDisputed!, "data/raw/natural-earth"),
    ),
  );
  write(
    "public/atlas/musulman/contested.json",
    mapContested(
      disputed.features,
      readContestedZones(
        readFileSync("data/curated/contested-zones.csv", "utf8"),
        new Set(sources.map((s) => s.slug)),
      ),
    ),
  );
  write("public/atlas/land.json", mapLand(await naturalEarth("ne_50m_land")));
  // Frontières actuelles, en repère sous les dynasties (3.6c).
  write(
    "public/atlas/borders.json",
    mapBorders(await naturalEarth("ne_50m_admin_0_boundary_lines_land")),
  );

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
