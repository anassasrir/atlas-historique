/**
 * Étape 2 du pipeline : souverains, batailles et sièges, capitales et lieux des dynasties, puis
 * monuments de data/curated/monuments.csv (3.4).
 *
 *   pnpm etl:fetch-graph             # polities.json + ruler-*.csv → data/build/graph.json
 *   pnpm etl:fetch-graph --refresh   # ignore le cache data/raw/wikidata/
 *
 * Découverte par SPARQL (titulaires des fonctions, événements avec la dynastie en participant),
 * puis détail de chaque entité par wbgetentities (cache par entité).
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { readCuratedEvents } from "./curated-events";
import {
  buildFigures,
  discoveryQuery,
  enrich,
  mainPlace,
  mergeCurated,
  MIN_SITELINKS,
  notabilityQuery,
  readCuratedFigures,
  WORKS_MAX,
  ROLES_READ,
  orderedRoles,
} from "./figures";
import { slugByWikidata } from "./geo/mapping";
import { buildGraph, capitals, headsOfState, type PolityRef } from "./graph";
import { readSlugLock } from "./lib/slug";
import { pipelineMinYear } from "./lib/atlases";
import { createCache } from "./lib/cache";
import { createHttp } from "./lib/http";
import { addMonuments, readMonuments } from "./monuments";
import type { Polity } from "./polities";
import { readReligionFamilies } from "./religions";
import {
  readRulerFamilies,
  readRulerPositions,
  readRulers,
  withSelfFamilies,
} from "./ruler-positions";
import { readSources } from "./sources";
import { fetchEntities } from "./wikidata/entities";
import { refs } from "./graph";
import { qid, runSparql, values } from "./wikidata/sparql";

/** Début de la période des atlas construits (le plus ancien). */
/** Personnes par requête de notoriété (longueur de l'adresse). */
const FIGURES_PER_QUERY = 200;
const MIN_YEAR = pipelineMinYear();
const BATTLE = "Q178561";
const SIEGE = "Q188055";

async function main() {
  const refresh = process.argv.includes("--refresh");
  const getJson = createHttp();
  const cache = createCache("data/raw/wikidata");
  const options = { getJson, cache, refresh };

  const polities = JSON.parse(readFileSync("data/build/polities.json", "utf8")) as Polity[];
  const refsList: PolityRef[] = polities.map((p) => ({
    wikidataId: p.wikidataId,
    startYear: p.startYear,
    endYear: p.endYear,
    spheres: p.spheres,
  }));
  const bySlug = new Map(polities.map((p) => [p.slug, p.wikidataId]));
  const positions = readRulerPositions(
    readFileSync("data/curated/ruler-positions.csv", "utf8"),
    bySlug,
  );
  const families = withSelfFamilies(
    readRulerFamilies(readFileSync("data/curated/ruler-families.csv", "utf8"), bySlug),
    polities.map((p) => p.wikidataId),
  );
  const sources = new Set(
    readSources(readFileSync("data/curated/sources.yaml", "utf8")).map((s) => s.slug),
  );
  const curatedRulers = readRulers(
    readFileSync("data/curated/rulers.csv", "utf8"),
    bySlug,
    sources,
  );
  const polityEntities = await fetchEntities(
    polities.map((p) => p.wikidataId),
    options,
  );

  // Titulaires des fonctions de souverain (toutes déclarations sauf dépréciées).
  const holders = new Set<string>();
  const positionIds = [...positions.keys()];
  for (let i = 0; i < positionIds.length; i += 40) {
    const rows = await runSparql(
      `SELECT DISTINCT ?person ?pos WHERE { ${values("pos", positionIds.slice(i, i + 40))}
        ?person p:P39 ?st . ?st ps:P39 ?pos ; wikibase:rank ?rank . FILTER(?rank != wikibase:DeprecatedRank) }`,
      options,
    );
    for (const row of rows) holders.add(qid(row.person!.value));
  }
  // Membres des familles régnantes qui ont occupé une fonction.
  const familyIds = [...families.keys()];
  for (let i = 0; i < familyIds.length; i += 40) {
    const rows = await runSparql(
      `SELECT DISTINCT ?person WHERE { ${values("family", familyIds.slice(i, i + 40))}
        ?person wdt:P53 ?family . FILTER EXISTS { ?person wdt:P39 ?pos } }`,
      options,
    );
    for (const row of rows) holders.add(qid(row.person!.value));
  }

  // Autres identifiants des dynasties (geo-mapping.csv), pour les batailles citées avec eux.
  const aliases = new Map<string, string>();
  for (const [id, slug] of slugByWikidata(
    polities,
    readFileSync("data/curated/geo-mapping.csv", "utf8"),
  ))
    if (bySlug.get(slug) !== id) aliases.set(id, bySlug.get(slug)!);

  // Batailles et sièges où la dynastie est participante (P710), par lots de dynasties.
  const events = new Map<string, { polities: string[]; siege: boolean }>();
  const ids = [...polities.map((p) => p.wikidataId), ...aliases.keys()];
  for (let i = 0; i < ids.length; i += 8) {
    const rows = await runSparql(
      `SELECT DISTINCT ?polity ?ev ?c WHERE { ${values("polity", ids.slice(i, i + 8))}
        ?ev wdt:P710 ?polity ; wdt:P31/wdt:P279* ?c . VALUES ?c { wd:${BATTLE} wd:${SIEGE} } }`,
      options,
    );
    for (const row of rows) {
      const id = qid(row.ev!.value);
      const current = events.get(id) ?? { polities: [], siege: false };
      const polity = qid(row.polity!.value);
      if (!current.polities.includes(polity)) current.polities.push(polity);
      current.siege ||= qid(row.c!.value) === SIEGE;
      events.set(id, current);
    }
  }

  // Batailles ajoutées à la main : sans belligérant sur Wikidata, ou citées sous un autre
  // identifiant de la dynastie (data/curated/events.csv, 3.4).
  const curatedEvents = readCuratedEvents(readFileSync("data/curated/events.csv", "utf8"), bySlug);
  for (const c of curatedEvents) {
    const current = events.get(c.wikidataId) ?? { polities: [], siege: false };
    for (const polity of c.polities)
      if (!current.polities.includes(polity)) current.polities.push(polity);
    events.set(c.wikidataId, current);
  }

  // Détail des personnes et événements, puis des lieux (capitales, lieux des événements).
  const heads = [...polityEntities.values()].flatMap((p) => headsOfState(p).map((h) => h.person));
  const entities = new Map(
    await fetchEntities(
      [...holders.keys(), ...events.keys(), ...heads, ...curatedRulers.map((r) => r.person)],
      options,
    ),
  );
  for (const c of curatedEvents) {
    const types = entities.get(c.wikidataId)?.claims?.P31 ?? [];
    if (types.some((t) => (t.mainsnak.datavalue?.value as { id?: string })?.id === SIEGE))
      events.get(c.wikidataId)!.siege = true;
  }
  const placeIds = new Set<string>();
  for (const polity of polityEntities.values())
    capitals(polity).forEach((c) => placeIds.add(c.place));
  for (const id of events.keys())
    for (const claim of entities.get(id)?.claims?.P276 ?? []) {
      const place = (claim.mainsnak.datavalue?.value as { id?: string } | undefined)?.id;
      if (place) placeIds.add(place);
    }
  for (const [id, entity] of await fetchEntities([...placeIds], options)) entities.set(id, entity);

  const built = buildGraph({
    polities: refsList,
    polityEntities,
    positions,
    families,
    curatedRulers,
    holders,
    events,
    entities,
    minYear: MIN_YEAR,
    aliases,
    lockedSlugs: readSlugLock(readFileSync("data/curated/entity-slugs.csv", "utf8")),
  });
  const monuments = readMonuments(readFileSync("data/curated/monuments.csv", "utf8"));
  const monumentEntities = await fetchEntities(
    monuments.map((m) => m.wikidataId),
    options,
  );
  const { graph, dropped: droppedMonuments } = addMonuments(
    built.graph,
    monuments,
    monumentEntities,
    readReligionFamilies(readFileSync("data/curated/religions.csv", "utf8")),
  );
  const { dropped } = built;
  for (const c of curatedEvents) {
    const entity = graph.entities.find((e) => e.wikidataId === c.wikidataId);
    if (entity && c.location) entity.location = c.location;
  }

  // Personnages importants (plan 2026-12-13) : découverte Wikidata et liste manuelle.
  const notability = new Map<string, number>();
  for (const row of await runSparql(discoveryQuery(), options))
    notability.set(qid(row.person!.value), Number(row.n!.value));
  const curatedFigures = readCuratedFigures(
    readFileSync("data/curated/figures.csv", "utf8"),
    sources,
    new Set(bySlug.keys()),
  );
  // Personnages célèbres (modèle Lumni) : domaine, biographie, œuvres et contemporain.
  const famousFigures = readCuratedFigures(
    readFileSync("data/curated/famous-figures.csv", "utf8"),
    sources,
    new Set(bySlug.keys()),
    "famous-figures.csv",
  );
  // Personnages célèbres des atlas européen et américain, avec leurs sphères.
  const regionalFigures = readCuratedFigures(
    readFileSync("data/curated/regional-figures.csv", "utf8"),
    sources,
    new Set(bySlug.keys()),
    "regional-figures.csv",
  );
  const curated = mergeCurated(curatedFigures, famousFigures, regionalFigures);
  curatedFigures.push(...famousFigures, ...regionalFigures);
  // Notoriété des listes manuelles, au moins le seuil pour ne pas finir en bas des fiches.
  const unranked = curatedFigures.map((c) => c.wikidataId).filter((id) => !notability.has(id));
  for (let i = 0; i < unranked.length; i += FIGURES_PER_QUERY)
    for (const row of await runSparql(
      notabilityQuery(unranked.slice(i, i + FIGURES_PER_QUERY)),
      options,
    ))
      notability.set(qid(row.person!.value), Math.max(Number(row.n!.value), MIN_SITELINKS));
  const figureIds = [
    ...new Set([...notability.keys(), ...curatedFigures.map((c) => c.wikidataId)]),
  ];
  const people = await fetchEntities(figureIds, options);
  const linked = new Set<string>();
  for (const person of people.values()) {
    const place = mainPlace(person, curated.get(person.id));
    if (place) linked.add(place);
    orderedRoles(person, curated.get(person.id)?.domain)
      .slice(0, ROLES_READ)
      .forEach((r) => linked.add(r));
    // Œuvres majeures des personnages célèbres : leur nom.
    if (curated.get(person.id)?.domain)
      refs(person, "P800")
        .slice(0, WORKS_MAX)
        .forEach((w) => linked.add(w));
  }
  const figureEntities = new Map([...people, ...(await fetchEntities([...linked], options))]);
  const {
    figures,
    known: knownFigures,
    dropped: droppedFigures,
  } = buildFigures({
    ids: figureIds,
    notability,
    entities: figureEntities,
    known: new Set(graph.entities.map((e) => e.wikidataId)),
    taken: new Set(graph.entities.map((e) => e.slug)),
    curated,
  });
  graph.entities.push(...figures);
  // Souverains connus : affichés aussi comme personnages, sans doublon.
  const graphById = new Map(graph.entities.map((e) => [e.wikidataId, e]));
  for (const f of knownFigures) enrich(graphById.get(f.wikidataId)!, f, curated.get(f.wikidataId));

  mkdirSync("data/build", { recursive: true });
  writeFileSync("data/build/graph.json", JSON.stringify(graph, null, 1));
  const count = (kind: string) => graph.entities.filter((e) => e.kind === kind).length;
  const ruled = new Set(
    graph.relations.filter((r) => r.predicate === "rules").map((r) => r.object),
  );
  console.info(
    `${count("figure")} souverains, ${count("event")} batailles et sièges, ${count("place")} lieux, ${graph.relations.length} relations → data/build/graph.json.`,
  );
  const withoutRulers = polities.filter((p) => !ruled.has(p.wikidataId)).map((p) => p.slug);
  if (withoutRulers.length > 0)
    console.warn(
      `Dynasties sans souverain (${withoutRulers.length}) : ${withoutRulers.join(", ")}`,
    );
  if (dropped.events.length > 0)
    console.warn(`${dropped.events.length} événements écartés (sans date ou avant ${MIN_YEAR}).`);
  console.info(
    `${figures.length} personnages et ${knownFigures.length} souverains connus (${figureIds.length} candidats ; écartés : ${droppedFigures.length}).`,
  );
  const missingCurated = curatedFigures.filter(
    (c) => ![...figures, ...knownFigures].some((f) => f.wikidataId === c.wikidataId),
  );
  if (missingCurated.length > 0)
    console.warn(
      `Personnages des listes manuelles écartés : ${missingCurated.map((c) => c.wikidataId).join(", ")}`,
    );
  const monumentCount = graph.entities.filter((e) => e.subtype === "monument").length;
  console.info(`${monumentCount} monuments sur ${monuments.length}.`);
  if (droppedMonuments.length > 0)
    console.warn(`Monuments écartés (sans date ou sans position) : ${droppedMonuments.join(", ")}`);
  if (dropped.missing.length > 0)
    console.warn(`Entités introuvables : ${dropped.missing.join(", ")}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
