/**
 * Étape 3 du pipeline : territoires datés depuis Cliopatria.
 *
 *   pnpm etl:build-geo   # data/sources.lock.json + polities.csv + geo-mapping.csv + geo-overrides/
 *                        #   + late-phases.csv + dependencies.csv + data/build/polities.json (dates retenues)
 *                        #   → data/build/territories.geojson (entrée du seed et, à l'étape 3, de tippecanoe)
 *                        #   + data/build/beyond-end.json (formes au-delà de la date de fin)
 *
 * Cliopatria (≈ 47 Mo compressé) est téléchargé une fois dans data/raw/cliopatria/, empreinte vérifiée.
 */
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { unzipSync } from "fflate";
import mapshaper from "mapshaper";
import { markBeyondEnd, readLatePhases } from "./geo/beyond-end";
import { buildTerritories, type ClioFeature, type Territory } from "./geo/cliopatria";
import { applyDerived, boxPolygon, readDerivedShapes } from "./geo/derived";
import {
  fillGaps,
  markDependencies,
  readDependencies,
  shapeAt,
  type Dependency,
} from "./geo/dependencies";
import { slugByWikidata } from "./geo/mapping";
import { readGeoOverrides } from "./geo/overrides";
import { simplifyTerritories } from "./geo/simplify";
import { pipelineMinYear } from "./lib/atlases";
import { downloadLocked, type LockedSource } from "./lib/download";
import { readCuratedPolities, type Polity } from "./polities";
import { readSources } from "./sources";

/** Début de la période des atlas construits (le plus ancien). */
const MIN_YEAR = pipelineMinYear();

async function main() {
  const lock = JSON.parse(readFileSync("data/sources.lock.json", "utf8")) as {
    cliopatria: LockedSource;
  };
  const zip = await downloadLocked(lock.cliopatria, "data/raw/cliopatria");
  const entry = Object.values(unzipSync(zip, { filter: (f) => f.name.endsWith(".geojson") }))[0];
  if (!entry) throw new Error("Archive Cliopatria sans fichier .geojson");
  const { features } = JSON.parse(new TextDecoder().decode(entry)) as { features: ClioFeature[] };

  const polities = readCuratedPolities(readFileSync("data/curated/polities.csv", "utf8"));
  const mapping = slugByWikidata(polities, readFileSync("data/curated/geo-mapping.csv", "utf8"));
  const { territories: clio, ignoredRelations } = buildTerritories(features, mapping, MIN_YEAR);
  // Formes dessinées à la main (zones absentes de Cliopatria), avec leur source.
  const dir = "data/curated/geo-overrides";
  const slugs = new Set(polities.map((p) => p.slug));
  const manual = readdirSync(dir)
    .filter((f) => f.endsWith(".geojson"))
    .flatMap((f) => readGeoOverrides(f, readFileSync(`${dir}/${f}`, "utf8"), slugs));
  const sources = new Set(
    readSources(readFileSync("data/curated/sources.yaml", "utf8")).map((s) => s.slug),
  );
  // Formes dérivées (conquêtes mal datées par Cliopatria : Niger saadien, AV-3-027), une à une ;
  // leurs formes de référence sont celles de Cliopatria, avant toute dérivation.
  let territories = clio;
  for (const d of readDerivedShapes(
    readFileSync("data/curated/derived-shapes.csv", "utf8"),
    slugs,
    sources,
  )) {
    if (!d.shape) {
      territories = applyDerived(territories, d, null);
      continue;
    }
    const base = shapeAt(clio, d.shape.slug, d.shape.year);
    if (!base)
      throw new Error(`derived-shapes.csv : ${d.shape.slug} sans forme en ${d.shape.year}`);
    const cutters = d.minus.map((m) => {
      const g = shapeAt(clio, m.slug, m.year);
      if (!g) throw new Error(`derived-shapes.csv : ${m.slug} sans forme en ${m.year}`);
      return g;
    });
    const geometry = await cut(base, [...cutters, ...d.boxes.map(boxPolygon)], "erase");
    if (!geometry) throw new Error(`derived-shapes.csv : ${d.slug} ${d.from}-${d.to}, forme vide`);
    territories = applyDerived(territories, d, geometry);
  }
  // États dépendants : mention du suzerain, années fondues dans l'empire comblées (plan 2026-12-12).
  const dependencies = readDependencies(
    readFileSync("data/curated/dependencies.csv", "utf8"),
    slugs,
    sources,
  );
  const fills = (
    await Promise.all(dependencies.map((d) => dependencyFills(territories, d, features)))
  ).flat();
  const dependent = [...markDependencies(territories, dependencies), ...fills];
  // Formes au-delà de la date de fin retenue signalées (AV-3-009), sauf phases tardives reconnues.
  const built = JSON.parse(readFileSync("data/build/polities.json", "utf8")) as Polity[];
  const ends = new Map(built.map((p) => [p.slug, p.endYear]));
  const latePhases = readLatePhases(readFileSync("data/curated/late-phases.csv", "utf8"), slugs);
  const { territories: marked, beyond } = markBeyondEnd(
    [...dependent, ...manual],
    ends,
    latePhases,
  );
  const simplified = await simplifyTerritories(marked, {
    intervalMeters: 500,
    precision: 0.0001,
  });

  mkdirSync("data/build", { recursive: true });
  writeFileSync("data/build/beyond-end.json", JSON.stringify(beyond, null, 1));
  writeFileSync(
    "data/build/territories.geojson",
    JSON.stringify({ type: "FeatureCollection", features: simplified }),
  );

  const covered = new Set(simplified.map((t) => t.properties.slug));
  const missing = polities.filter((p) => !covered.has(p.slug)).map((p) => p.slug);
  const subordinate = simplified.filter((t) => t.properties.control !== "direct").length;
  console.info(
    `${simplified.length} formes pour ${covered.size} dynasties (${subordinate} sous suzeraineté) → data/build/territories.geojson (Cliopatria ${lock.cliopatria.version}).`,
  );
  console.info(
    `${beyond.length} dynasties aux formes prolongées après leur date de fin, signalées → data/build/beyond-end.json.`,
  );
  if (missing.length > 0)
    console.warn(`Sans forme dans Cliopatria (${missing.length}) : ${missing.join(", ")}`);
  if (ignoredRelations.length > 0)
    console.warn(`Relations au motif inconnu, ignorées : ${ignoredRelations.join(" ; ")}`);
}

/** Formes qui comblent une période de dépendance : forme reprise (`shape`), découpée au besoin. */
async function dependencyFills(
  territories: Territory[],
  d: Dependency,
  features: readonly ClioFeature[],
): Promise<Territory[]> {
  if (d.shape === null) return [];
  const base = shapeAt(territories, d.shape.slug, d.shape.year);
  if (!base) throw new Error(`dependencies.csv : ${d.shape.slug} sans forme en ${d.shape.year}`);
  const ids = d.minus.length > 0 ? d.minus : d.within;
  if (ids.length === 0) return fillGaps(territories, d, base);
  const cutters = features
    .filter(
      (f) =>
        ids.includes(f.properties.Wikidata) &&
        f.properties.FromYear <= d.to &&
        f.properties.ToYear >= d.from,
    )
    .flatMap((f) => (f.geometry ? [f.geometry] : []));
  const geometry = await cut(base, cutters, d.minus.length > 0 ? "erase" : "clip");
  if (!geometry) throw new Error(`dependencies.csv : ${d.slug} ${d.from}-${d.to}, forme vide`);
  return fillGaps(territories, d, geometry);
}

/**
 * Forme `base` diminuée des formes `cutters` (`erase`) ou réduite à elles (`clip`), avec
 * mapshaper ; parts de moins de 500 km² écartées (reliquats de tracés imprécis). null si vide.
 */
async function cut(
  base: Territory["geometry"],
  cutters: readonly Territory["geometry"][],
  mode: "erase" | "clip",
): Promise<Territory["geometry"] | null> {
  if (cutters.length === 0) return mode === "erase" ? base : null;
  const collection = (list: readonly Territory["geometry"][]) => ({
    type: "FeatureCollection",
    features: list.map((geometry) => ({ type: "Feature", properties: {}, geometry })),
  });
  const output = await mapshaper.applyCommands(
    `-i base.json -${mode} cut.json -dissolve -filter-slivers min-area=500km2 -o out.json geojson-type=FeatureCollection`,
    { "base.json": collection([base]), "cut.json": collection(cutters) },
  );
  return (
    (
      JSON.parse(String(output["out.json"])) as {
        features: { geometry: Territory["geometry"] | null }[];
      }
    ).features[0]?.geometry ?? null
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
