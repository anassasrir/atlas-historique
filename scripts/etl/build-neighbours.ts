/**
 * Voisins en gris de la carte (étape 3) : États de Cliopatria proches des territoires de l'atlas.
 *
 *   pnpm etl:build-neighbours   # Cliopatria + data/build/territories.geojson → data/build/neighbours.geojson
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
import { downloadLocked, type LockedSource } from "./lib/download";
import { createHttp } from "./lib/http";
import { buildPoint, readCuratedPoints } from "./points";
import { fetchEntities } from "./wikidata/entities";

const MIN_YEAR = 610;
/** Zone de la carte de l'atlas (ouest, sud, est, nord) : les empires coloniaux y sont découpés. */
const CLIP = [-30, -40, 150, 65].join(",");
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
  const atlas = territories.map((t) => ({
    box: bbox(t.geometry),
    from: t.properties.from,
    to: t.properties.to,
  }));
  const ownNames = new Set([
    ...territories.map((t) => t.properties.ref),
    ...EXCLUDED.flatMap((name) => [name, `(${name})`]),
  ]);
  const selected = selectNeighbours(features, atlas, ownNames, {
    minYear: MIN_YEAR,
    margin: 3,
    minAreaKm2: 20_000,
  });
  // Contexte seulement : découpé à la zone de l'atlas, coordonnées au centième de degré. Une forme
  // par décennie, sauf les petits États après 1900 (tranches exactes) ; simplification à 10 km avant
  // 1900, à 2 km ensuite, près de formes précises (Territoire palestinien occupé, Liban).
  const { compact, wide } = partitionByExtent(selected, COMPACT);
  const { before, after } = splitAt(compact, RECENT);
  const sampled = [...sampleSlices([...wide, ...before], STEP), ...after];
  const simplify = async (features: Neighbour[], interval: number) => {
    if (features.length === 0) return [];
    const output = await mapshaper.applyCommands(
      `-i in.json -clip bbox=${CLIP} -simplify interval=${interval} -filter-slivers -o out.json precision=0.01`,
      { "in.json": { type: "FeatureCollection", features } },
    );
    return (
      JSON.parse(String(output["out.json"])) as {
        features: (Neighbour & { geometry: Neighbour["geometry"] | null })[];
      }
    ).features.filter((f): f is Neighbour => f.geometry !== null);
  };
  const simplified = [
    ...(await simplify(
      sampled.filter((f) => f.properties.to < RECENT),
      10_000,
    )),
    ...(await simplify(
      sampled.filter((f) => f.properties.to >= RECENT),
      2_000,
    )),
  ];

  const curatedPoints = readCuratedPoints(readFileSync("data/curated/polity-points.csv", "utf8"));
  const ids = [
    ...new Set([
      ...simplified.map((f) => f.properties.wikidata).filter((q) => q !== null),
      ...curatedPoints.map((p) => p.wikidataId),
      ...curatedPoints.flatMap((p) => (p.place ? [p.place] : [])),
    ]),
  ];
  const entities = await fetchEntities(ids, {
    getJson: createHttp(),
    cache: createCache("data/raw/wikidata"),
  });
  const span = new Map<string, { start: number; end: number }>();
  for (const { properties: p } of simplified) {
    const s = span.get(p.name);
    span.set(p.name, {
      start: Math.min(s?.start ?? p.from, p.from),
      end: Math.max(s?.end ?? p.to, p.to),
    });
  }
  const out = simplified.map((f) => {
    const labels = f.properties.wikidata ? entities.get(f.properties.wikidata)?.labels : undefined;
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
  writeFileSync(
    "data/build/neighbours.geojson",
    JSON.stringify({ type: "FeatureCollection", features: out }),
  );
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
  console.info(
    `${out.length} formes pour ${span.size} États voisins → data/build/neighbours.geojson.`,
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
