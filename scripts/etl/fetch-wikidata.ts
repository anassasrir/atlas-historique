/**
 * Étape 1 du pipeline : fiches des dynasties depuis Wikidata.
 *
 *   pnpm etl:fetch-wikidata             # data/curated/polities.csv → data/build/polities.json
 *   pnpm etl:fetch-wikidata --refresh   # ignore le cache data/raw/wikidata/
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createCache } from "./lib/cache";
import { createHttp } from "./lib/http";
import { readOverrides } from "./overrides";
import {
  applyDateOverrides,
  applyNameOverrides,
  buildPolity,
  readCuratedPolities,
  type Polity,
} from "./polities";
import { applyReligions, readReligionFamilies, readReligionOverrides } from "./religions";
import { readSources } from "./sources";
import { fetchEntities } from "./wikidata/entities";

async function main() {
  const refresh = process.argv.includes("--refresh");
  const curated = readCuratedPolities(readFileSync("data/curated/polities.csv", "utf8"));
  const entities = await fetchEntities(
    curated.map((p) => p.wikidataId),
    { getJson: createHttp(), cache: createCache("data/raw/wikidata"), refresh },
  );

  const built: Polity[] = [];
  const problems: string[] = [];
  for (const row of curated) {
    const entity = entities.get(row.wikidataId);
    if (!entity || entity.missing !== undefined) {
      problems.push(`${row.slug} : ${row.wikidataId} introuvable sur Wikidata`);
      continue;
    }
    const polity = buildPolity(row, entity);
    if (polity.startYear === null) problems.push(`${row.slug} : pas de date de fondation (P571)`);
    if (polity.endYear === null) problems.push(`${row.slug} : pas de date de fin (P576)`);
    for (const lang of ["fr", "en", "ar"] as const)
      if (!polity.name[lang]) problems.push(`${row.slug} : pas de nom en ${lang}`);
    built.push(polity);
  }
  // Dates et noms officiels corrigés à la main, avec leur source (overrides.yaml, sources.yaml).
  const { dates, names } = readOverrides(readFileSync("data/curated/overrides.yaml", "utf8"));
  const sources = readSources(readFileSync("data/curated/sources.yaml", "utf8"));
  const sourceSlugs = new Set(sources.map((s) => s.slug));
  const named = applyNameOverrides(
    applyDateOverrides(built, dates, sourceSlugs),
    names,
    sourceSlugs,
  );
  // Religion d'État ou officielle : sphère des atlas religieux (religions.ts).
  const polities = applyReligions(
    named,
    entities,
    readReligionFamilies(readFileSync("data/curated/religions.csv", "utf8")),
    readReligionOverrides(readFileSync("data/curated/polity-religions.csv", "utf8")),
  );

  mkdirSync("data/build", { recursive: true });
  writeFileSync("data/build/polities.json", JSON.stringify(polities, null, 2));
  console.info(
    `${polities.length} dynasties écrites dans data/build/polities.json (${dates.length} dates et ${names.length} noms corrigés).`,
  );
  if (problems.length > 0)
    console.warn(`À vérifier (${problems.length}) :\n- ${problems.join("\n- ")}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
