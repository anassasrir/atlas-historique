/**
 * Étape 3 du pipeline : territoires datés depuis Cliopatria.
 *
 *   pnpm etl:build-geo   # data/sources.lock.json + polities.csv + geo-mapping.csv + geo-overrides/
 *                        #   + late-phases.csv + data/build/polities.json (dates retenues)
 *                        #   → data/build/territories.geojson (entrée du seed et, à l'étape 3, de tippecanoe)
 *                        #   + data/build/beyond-end.json (formes au-delà de la date de fin)
 *
 * Cliopatria (≈ 47 Mo compressé) est téléchargé une fois dans data/raw/cliopatria/, empreinte vérifiée.
 */
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { unzipSync } from "fflate";
import { markBeyondEnd, readLatePhases } from "./geo/beyond-end";
import { buildTerritories, type ClioFeature } from "./geo/cliopatria";
import { slugByWikidata } from "./geo/mapping";
import { readGeoOverrides } from "./geo/overrides";
import { simplifyTerritories } from "./geo/simplify";
import { downloadLocked, type LockedSource } from "./lib/download";
import { readCuratedPolities, type Polity } from "./polities";

/** Début de la période des atlas actifs (Atlas du monde musulman : 610). */
const MIN_YEAR = 610;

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
  const { territories, ignoredRelations } = buildTerritories(features, mapping, MIN_YEAR);
  // Formes dessinées à la main (zones absentes de Cliopatria), avec leur source.
  const dir = "data/curated/geo-overrides";
  const slugs = new Set(polities.map((p) => p.slug));
  const manual = readdirSync(dir)
    .filter((f) => f.endsWith(".geojson"))
    .flatMap((f) => readGeoOverrides(f, readFileSync(`${dir}/${f}`, "utf8"), slugs));
  // Formes au-delà de la date de fin retenue signalées (AV-3-009), sauf phases tardives reconnues.
  const built = JSON.parse(readFileSync("data/build/polities.json", "utf8")) as Polity[];
  const ends = new Map(built.map((p) => [p.slug, p.endYear]));
  const latePhases = readLatePhases(readFileSync("data/curated/late-phases.csv", "utf8"), slugs);
  const { territories: marked, beyond } = markBeyondEnd(
    [...territories, ...manual],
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

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
