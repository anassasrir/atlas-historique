/**
 * Étape 2.4 du pipeline : résumés Wikipédia FR/EN/AR et images Commons des entités.
 *
 *   pnpm etl:fetch-wikipedia             # polities.json + graph.json → data/build/wikipedia.json
 *   pnpm etl:fetch-wikipedia --refresh   # ignore les caches data/raw/wikipedia/ et data/raw/commons/
 *
 * Les titres d'articles et les fichiers d'image viennent des entités Wikidata déjà en cache
 * (data/raw/wikidata/) ; lancer etl:fetch-wikidata et etl:fetch-graph avant. S'y ajoutent
 * l'illustration de chaque dynastie (choix à la main, P18 ou image de tête Wikipédia, voir
 * illustrations.ts) et les belligérants des batailles (P710, noms demandés à Wikidata).
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { buildEnrichment, imageFiles, type TargetKind } from "./enrich";
import { isArtwork, pickIllustration, readPolityImages } from "./illustrations";
import type { Graph } from "./graph";
import { createCache } from "./lib/cache";
import { createHttp } from "./lib/http";
import { readOverrides } from "./overrides";
import type { Polity } from "./polities";
import { fetchCommonsCategories, fetchCommonsFiles } from "./wikipedia/commons";
import { fetchIntros } from "./wikipedia/intros";
import { fetchPageImages } from "./wikipedia/pageimages";
import { fetchSummaries, type Summary } from "./wikipedia/summaries";
import { fetchEntities, LANGS, type Lang } from "./wikidata/entities";
import { bestClaims, labels, wikipediaTitles } from "./wikidata/parse";

const POLITY_IMAGES = "data/curated/polity-images.csv";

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

  // Personnages célèbres : introduction complète (2 ou 3 paragraphes) pour leur fiche.
  const famous = graph.entities.filter((e) => e.famous);
  const intros: Record<string, Partial<Record<Lang, string[]>>> = {};
  for (const lang of LANGS) {
    const titles = famous.flatMap((e) => e.wikipedia?.[lang] ?? []);
    const found = await fetchIntros(lang, titles, { ...http, cache: wikiCache });
    for (const e of famous) {
      const title = e.wikipedia?.[lang];
      const paragraphs = title ? found.get(title) : undefined;
      if (paragraphs) (intros[e.wikidataId] ??= {})[lang] = paragraphs;
    }
    console.info(
      `Introductions ${lang} : ${found.size} sur ${famous.length} personnages célèbres.`,
    );
  }
  mkdirSync("data/build", { recursive: true });
  writeFileSync("data/build/famous-intros.json", JSON.stringify(intros));

  // Illustration des dynasties : choix à la main, sinon P18, sinon image de tête Wikipédia.
  const curated = existsSync(POLITY_IMAGES)
    ? readPolityImages(readFileSync(POLITY_IMAGES, "utf8"))
    : new Map<string, string>();
  const pageImages = {} as Record<Lang, Map<string, string>>;
  for (const lang of ["en", "fr", "ar"] as const) {
    const titles = polities.flatMap((p) => {
      const entity = entities.get(p.wikidataId);
      return entity ? (wikipediaTitles(entity)[lang] ?? []) : [];
    });
    pageImages[lang] = await fetchPageImages(lang, titles, { ...http, cache: wikiCache });
  }
  const candidatesOf = new Map<string, { own: Set<string>; files: (string | undefined)[] }>();
  for (const p of polities) {
    const entity = entities.get(p.wikidataId);
    if (!entity) continue;
    const titles = wikipediaTitles(entity);
    const p18 = bestClaims(entity, "P18")[0]?.mainsnak.datavalue?.value;
    candidatesOf.set(p.wikidataId, {
      own: new Set(imageFiles(entity, "polity").map((i) => i.file)),
      files: [
        typeof p18 === "string" ? p18 : undefined,
        ...(["en", "fr", "ar"] as const).map((l) =>
          titles[l] ? pageImages[l].get(titles[l]!) : undefined,
        ),
      ],
    });
  }
  // Catégories Commons des candidats qui passent le tri par nom : écarte cartes et jeux.
  const categories = await fetchCommonsCategories(
    [...candidatesOf.values()].flatMap((c) =>
      c.files.filter((f): f is string => !!f && isArtwork(f)),
    ),
    { ...http, cache: createCache("data/raw/commons") },
  );
  const illustrations = new Map<string, string>();
  for (const p of polities) {
    const c = candidatesOf.get(p.wikidataId);
    const file = c && pickIllustration(curated.get(p.slug), c.files, c.own, categories);
    if (file) illustrations.set(p.wikidataId, file);
  }
  console.info(`Illustrations : ${illustrations.size} dynasties sur ${polities.length}.`);

  // Belligérants des batailles et sièges (P710) ; noms des belligérants absents du cache.
  const events: Record<string, string[]> = {};
  for (const t of targets) {
    if (t.kind !== "event") continue;
    const entity = entities.get(t.wikidataId);
    const ids = (entity ? bestClaims(entity, "P710") : [])
      .map((c) => (c.mainsnak.datavalue?.value as { id?: string } | undefined)?.id)
      .filter((id): id is string => !!id);
    if (ids.length > 0) events[t.wikidataId] = [...new Set(ids)];
  }
  const sides = await fetchEntities([...new Set(Object.values(events).flat())], {
    getJson,
    cache: createCache("data/raw/wikidata"),
  });
  const names = Object.fromEntries([...sides].map(([id, e]) => [id, labels(e)]));

  const files = [
    ...targets.flatMap((t) => {
      const entity = entities.get(t.wikidataId);
      return entity ? imageFiles(entity, t.kind).map((i) => i.file) : [];
    }),
    ...illustrations.values(),
  ];
  const commons = await fetchCommonsFiles(files, {
    ...http,
    cache: createCache("data/raw/commons"),
  });

  const data = buildEnrichment({
    targets,
    entities,
    summaries,
    files: commons,
    noFigurative,
    illustrations,
    participants: { events, names },
  });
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
