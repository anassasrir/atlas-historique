/**
 * Voisins en gris de la carte (étape 3) : États de Cliopatria proches des territoires de l'atlas.
 *
 *   pnpm etl:build-neighbours   # Cliopatria + data/build/territories.geojson
 *                               #   → data/build/neighbours.<atlas>.geojson, un fichier par atlas construit
 *
 * Noms FR/EN/AR depuis Wikidata (libellés, cache data/raw/wikidata/), à défaut le nom Cliopatria.
 * Repères nommés (data/curated/polity-points.csv, royaumes sans forme connue) complétés avec
 * Wikidata → data/build/polity-points.json.
 * À lancer après etl:build-geo ; Cliopatria vient du cache de build-geo.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { unzipSync } from "fflate";
import type { ClioFeature, Territory } from "./geo/cliopatria";
import mapshaper from "mapshaper";
import {
  bbox,
  partitionByExtent,
  sampleSlices,
  selectNeighbours,
  splitAt,
  type Neighbour,
} from "./geo/neighbours";
import { createCache } from "./lib/cache";
import { etlAtlases, inAtlas, pipelineMinYear } from "./lib/atlases";
import { downloadLocked, type LockedSource } from "./lib/download";
import { createHttp } from "./lib/http";
import { buildPoint, readCuratedPoints } from "./points";
import { fetchEntities } from "./wikidata/entities";

/** Début du pipeline : repères nommés écartés s'ils finissent avant. */
const MIN_YEAR = pipelineMinYear();
/**
 * Formes de Cliopatria jamais dessinées en voisin :
 * - les États-Unis, dont la forme couvre ici le Liberia (XIXe siècle), Guam et l'Irak occupé
 *   (2003-2011), que la prise par décennie prolongeait jusqu'en 2019 ;
 * - les zones contestées et groupes armés que la décision 0005 traite à part (étape 6) : sans cela,
 *   Gaza ou le nord de Chypre seraient marqués « hors de l'atlas du monde musulman ».
 */
const EXCLUDED = [
  "United States of America",
  "Gaza/Hamas",
  "Palestinians",
  "Turkish Republic of Northern Cyprus",
  "Chechen Republic",
  "Syrian Mujahideen",
  "Afghanistan Mujahideen",
  "Kashmir and Jammu",
];
/**
 * À partir de cette année, voisins simplifiés à 2 km au lieu de 10, et petits États aux dates exactes
 * de Cliopatria : pris par décennie, le Sinaï occupé de 1967 à 1982 débordait jusqu'en 1989.
 */
const RECENT = 1900;
/** Une forme par État et par décennie, sauf petits États après RECENT. */
const STEP = 10;
/**
 * Côté maximal (degrés) d'un « petit État » aux dates exactes. Les empires coloniaux changent de
 * forme presque chaque année : à dates exactes, le bloc du XXe siècle passerait à 1,6 Mo gzip.
 */
const COMPACT = 12;

/**
 * Contexte seulement : découpé à la zone de l'atlas, coordonnées au centième de degré. Une forme
 * par décennie, sauf les petits États après 1900 (tranches exactes) ; simplification à 10 km avant
 * 1900, à 2 km ensuite, près de formes précises (Territoire palestinien occupé, Liban).
 */
async function simplifyNeighbours(selected: Neighbour[], clip: string): Promise<Neighbour[]> {
  const { compact, wide } = partitionByExtent(selected, COMPACT);
  const { before, after } = splitAt(compact, RECENT);
  const sampled = [...sampleSlices([...wide, ...before], STEP), ...after];
  const simplify = async (features: Neighbour[], interval: number) => {
    if (features.length === 0) return [];
    const output = await mapshaper.applyCommands(
      `-i in.json -clip bbox=${clip} -simplify interval=${interval} -filter-slivers -o out.json precision=0.01`,
      { "in.json": { type: "FeatureCollection", features } },
    );
    return (
      JSON.parse(String(output["out.json"])) as {
        features: (Neighbour & { geometry: Neighbour["geometry"] | null })[];
      }
    ).features.filter((f): f is Neighbour => f.geometry !== null);
  };
  return [
    ...(await simplify(
      sampled.filter((f) => f.properties.to < RECENT),
      10_000,
    )),
    ...(await simplify(
      sampled.filter((f) => f.properties.to >= RECENT),
      2_000,
    )),
  ];
}

async function main() {
  const lock = JSON.parse(readFileSync("data/sources.lock.json", "utf8")) as {
    cliopatria: LockedSource;
  };
  const zip = await downloadLocked(lock.cliopatria, "data/raw/cliopatria");
  const entry = Object.values(unzipSync(zip, { filter: (f) => f.name.endsWith(".geojson") }))[0];
  if (!entry) throw new Error("Archive Cliopatria sans fichier .geojson");
  const { features } = JSON.parse(new TextDecoder().decode(entry)) as { features: ClioFeature[] };

  const territories = (
    JSON.parse(readFileSync("data/build/territories.geojson", "utf8")) as { features: Territory[] }
  ).features;
  const spheres = new Map(
    (
      JSON.parse(readFileSync("data/build/polities.json", "utf8")) as {
        slug: string;
        spheres: string[];
      }[]
    ).map((p) => [p.slug, p.spheres]),
  );
  // Voisins de chaque atlas : formes Cliopatria proches de ses territoires, hors des siens. Une
  // dynastie d'un autre atlas (Abbassides vus de l'atlas européen) y reste un voisin.
  const perAtlas: { slug: string; features: Neighbour[] }[] = [];
  for (const { atlas, clip } of etlAtlases()) {
    const own = territories.filter((t) => inAtlas(spheres.get(t.properties.slug), atlas));
    const boxes = own.map((t) => ({
      box: bbox(t.geometry),
      from: t.properties.from,
      to: t.properties.to,
    }));
    const ownNames = new Set([
      ...own.map((t) => t.properties.ref),
      ...EXCLUDED.flatMap((name) => [name, `(${name})`]),
    ]);
    const selected = selectNeighbours(features, boxes, ownNames, {
      minYear: atlas.minYear,
      margin: 3,
      minAreaKm2: 20_000,
    });
    perAtlas.push({
      slug: atlas.slug,
      features: await simplifyNeighbours(selected, clip.join(",")),
    });
  }
  const curatedPoints = readCuratedPoints(readFileSync("data/curated/polity-points.csv", "utf8"));
  const ids = [
    ...new Set([
      ...perAtlas.flatMap(({ features }) =>
        features.map((f) => f.properties.wikidata).filter((q) => q !== null),
      ),
      ...curatedPoints.map((p) => p.wikidataId),
      ...curatedPoints.flatMap((p) => (p.place ? [p.place] : [])),
    ]),
  ];
  const entities = await fetchEntities(ids, {
    getJson: createHttp(),
    cache: createCache("data/raw/wikidata"),
  });
  for (const { slug, features: simplified } of perAtlas) {
    const span = new Map<string, { start: number; end: number }>();
    for (const { properties: p } of simplified) {
      const s = span.get(p.name);
      span.set(p.name, {
        start: Math.min(s?.start ?? p.from, p.from),
        end: Math.max(s?.end ?? p.to, p.to),
      });
    }
    const out = simplified.map((f) => {
      const labels = f.properties.wikidata
        ? entities.get(f.properties.wikidata)?.labels
        : undefined;
      const name = f.properties.name;
      return {
        type: "Feature",
        properties: {
          name,
          fr: labels?.fr?.value ?? name,
          en: labels?.en?.value ?? name,
          ar: labels?.ar?.value ?? labels?.en?.value ?? name,
          from: f.properties.from,
          to: f.properties.to,
          ...span.get(name)!,
        },
        geometry: f.geometry,
      };
    });
    const path = `data/build/neighbours.${slug}.geojson`;
    writeFileSync(path, JSON.stringify({ type: "FeatureCollection", features: out }));
    console.info(`${out.length} formes pour ${span.size} États voisins → ${path}.`);
  }
  const points = curatedPoints.flatMap((p) => {
    const point = buildPoint(
      p,
      entities.get(p.wikidataId),
      MIN_YEAR,
      p.place ? entities.get(p.place) : undefined,
    );
    if (!point)
      console.warn(`Repère ${p.slug} écarté : dates inconnues ou antérieures à ${MIN_YEAR}.`);
    return point ? [point] : [];
  });
  writeFileSync("data/build/polity-points.json", JSON.stringify(points, null, 2));
  console.info(`${points.length} repères nommés → data/build/polity-points.json.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
