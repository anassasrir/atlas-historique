/**
 * Étape 2.4 du pipeline : résumés Wikipédia FR/EN/AR et images Commons des entités.
 *
 *   pnpm etl:fetch-wikipedia             # polities.json + graph.json → data/build/wikipedia.json
 *   pnpm etl:fetch-wikipedia --refresh   # ignore les caches data/raw/wikipedia/ et data/raw/commons/
 *
 * Les titres d'articles et les fichiers d'image viennent des entités Wikidata déjà en cache
 * (data/raw/wikidata/) ; lancer etl:fetch-wikidata et etl:fetch-graph avant.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { buildEnrichment, imageFiles, type TargetKind } from "./enrich";
import type { Graph } from "./graph";
import { createCache } from "./lib/cache";
import { createHttp } from "./lib/http";
import { readOverrides } from "./overrides";
import type { Polity } from "./polities";
import { fetchCommonsFiles } from "./wikipedia/commons";
import { fetchSummaries, type Summary } from "./wikipedia/summaries";
import { fetchEntities, LANGS, type Lang } from "./wikidata/entities";
import { wikipediaTitles } from "./wikidata/parse";

async function main() {
  const refresh = process.argv.includes("--refresh");
  const getJson = createHttp();
  const http = { getJson, refresh };

  const polities = JSON.parse(readFileSync("data/build/polities.json", "utf8")) as Polity[];
  const graph = JSON.parse(readFileSync("data/build/graph.json", "utf8")) as Graph;
  const { noFigurative } = readOverrides(readFileSync("data/curated/overrides.yaml", "utf8"));
  const targets: { wikidataId: string; kind: TargetKind }[] = [
    ...polities.map((p) => ({ wikidataId: p.wikidataId, kind: "polity" as const })),
    ...graph.entities.map((e) => ({ wikidataId: e.wikidataId, kind: e.kind })),
  ];

  // Entités déjà en cache : aucun appel à Wikidata si fetch-wikidata et fetch-graph ont tourné.
  const entities = await fetchEntities(
    targets.map((t) => t.wikidataId),
    { getJson, cache: createCache("data/raw/wikidata") },
  );

  const wikiCache = createCache("data/raw/wikipedia");
  const summaries = {} as Record<Lang, Map<string, Summary>>;
  for (const lang of LANGS) {
    const titles = [...entities.values()].flatMap((e) => wikipediaTitles(e)[lang] ?? []);
    summaries[lang] = await fetchSummaries(lang, titles, { ...http, cache: wikiCache });
    console.info(
      `Wikipédia ${lang} : ${summaries[lang].size} résumés sur ${titles.length} articles.`,
    );
  }

  const files = targets.flatMap((t) => {
    const entity = entities.get(t.wikidataId);
    return entity ? imageFiles(entity, t.kind).map((i) => i.file) : [];
  });
  const commons = await fetchCommonsFiles(files, {
    ...http,
    cache: createCache("data/raw/commons"),
  });

  const data = buildEnrichment({ targets, entities, summaries, files: commons, noFigurative });
  mkdirSync("data/build", { recursive: true });
  writeFileSync("data/build/wikipedia.json", JSON.stringify(data));

  const withText = (lang: Lang) => data.texts.filter((t) => t.summary[lang]).length;
  console.info(
    `${data.texts.length} entités : résumé FR ${withText("fr")}, EN ${withText("en")}, AR ${withText("ar")} ; ` +
      `${data.media.length} images (${data.media.filter((m) => !m.allowed).length} masquées, décision 0005) → data/build/wikipedia.json.`,
  );
  const none = data.texts.filter((t) => Object.keys(t.summary).length === 0).length;
  if (none > 0) console.warn(`${none} entités sans aucun résumé Wikipédia.`);
  if (data.missingFiles.length > 0)
    console.warn(`${data.missingFiles.length} images introuvables sur Commons ou sans licence.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
