/**
 * Étape 1 du pipeline : fiches des dynasties depuis Wikidata.
 *
 *   pnpm etl:fetch-wikidata             # data/curated/polities.csv → data/build/polities.json
 *   pnpm etl:fetch-wikidata --refresh   # ignore le cache data/raw/wikidata/
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createCache } from "./lib/cache";
import { createHttp } from "./lib/http";
import { buildPolity, readCuratedPolities, type Polity } from "./polities";
import { fetchEntities } from "./wikidata/entities";

async function main() {
  const refresh = process.argv.includes("--refresh");
  const curated = readCuratedPolities(readFileSync("data/curated/polities.csv", "utf8"));
  const entities = await fetchEntities(
    curated.map((p) => p.wikidataId),
    { getJson: createHttp(), cache: createCache("data/raw/wikidata"), refresh },
  );

  const polities: Polity[] = [];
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
    polities.push(polity);
  }

  mkdirSync("data/build", { recursive: true });
  writeFileSync("data/build/polities.json", JSON.stringify(polities, null, 2));
  console.info(`${polities.length} dynasties écrites dans data/build/polities.json.`);
  if (problems.length > 0)
    console.warn(`À vérifier (${problems.length}) :\n- ${problems.join("\n- ")}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
