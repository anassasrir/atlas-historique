/**
 * Étape du pipeline : œuvres de la rubrique « Culture » (ticket 94).
 *
 *   pnpm etl:fetch-works             # data/curated/works.csv → data/build/works.json
 *   pnpm etl:fetch-works --refresh   # ignore les caches data/raw/
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { notabilityQuery } from "./figures";
import { createCache } from "./lib/cache";
import { createHttp } from "./lib/http";
import { fetchEntities } from "./wikidata/entities";
import { qid, runSparql } from "./wikidata/sparql";
import { fetchCommonsFiles } from "./wikipedia/commons";
import { authorsOf, buildWorks, readWorks } from "./works";

/** Œuvres par requête de notoriété (longueur de l'adresse). */
const WORKS_PER_QUERY = 200;

async function main() {
  const http = { getJson: createHttp(), refresh: process.argv.includes("--refresh") };
  const options = { ...http, cache: createCache("data/raw/wikidata") };
  const polities = JSON.parse(readFileSync("data/build/polities.json", "utf8")) as {
    slug: string;
  }[];
  const curated = readWorks(
    readFileSync("data/curated/works.csv", "utf8"),
    new Set(polities.map((p) => p.slug)),
  );
  const ids = curated.map((c) => c.wikidataId);
  const entities = await fetchEntities(ids, options);
  const authors = curated.flatMap((c) => {
    const entity = entities.get(c.wikidataId);
    return c.authors ?? (entity ? authorsOf(entity, c.kind) : []);
  });
  for (const [id, entity] of await fetchEntities(authors, options)) entities.set(id, entity);
  const languages = new Map<string, number>();
  for (let i = 0; i < ids.length; i += WORKS_PER_QUERY)
    for (const row of await runSparql(notabilityQuery(ids.slice(i, i + WORKS_PER_QUERY)), options))
      languages.set(qid(row.person!.value), Number(row.n!.value));

  const { works, missing } = buildWorks(curated, entities, languages);
  const files = await fetchCommonsFiles(
    works.flatMap((w) => w.image ?? []),
    { ...http, cache: createCache("data/raw/commons") },
  );
  mkdirSync("data/build", { recursive: true });
  writeFileSync(
    "data/build/works.json",
    JSON.stringify(
      works.map((w) => ({ ...w, image: w.image ? (files.get(w.image) ?? null) : null })),
      null,
      1,
    ),
  );
  console.info(
    `${works.length} œuvres, ${works.filter((w) => w.prize).length} primées, ${works.filter((w) => w.unesco).length} à l'UNESCO, ${files.size} images libres → data/build/works.json.`,
  );
  if (missing.length > 0) console.warn(`Œuvres écartées : ${missing.join(", ")}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
