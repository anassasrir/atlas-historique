/**
 * Dernière étape du pipeline : charge data/build/ dans la base, dans l'ordre des dépendances
 * (dynasties, souverains, événements et lieux, textes et images, ouvrages et dates disputées,
 * puis territoires). Les entités Wikidata sorties du pipeline sont supprimées. Un fichier absent est sauté avec un avertissement.
 *
 *   pnpm etl:seed   # PGlite (.pglite/) en local, Neon si DATABASE_URL est défini
 *
 * Idempotent : relancer donne la même base. Arrêter `pnpm dev` avant : deux processus ne
 * peuvent pas ouvrir la même base PGlite.
 */
import { existsSync, readFileSync } from "node:fs";
import { getDb } from "../../src/db";
import type { Territory } from "./geo/cliopatria";
import type { Graph } from "./graph";
import type { DisputeRecord } from "./check";
import type { Enrichment } from "./enrich";
import { seedGraph } from "./seed-graph";
import type { Polity } from "./polities";
import { seedPolities } from "./seed-polities";
import { removeOrphans, seedDisputes, seedSources } from "./seed-reference";
import { readSources } from "./sources";
import { seedTerritories } from "./seed-territories";
import { seedWikipedia } from "./seed-wikipedia";

function readBuild<T>(file: string): T | undefined {
  const path = `data/build/${file}`;
  if (existsSync(path)) return JSON.parse(readFileSync(path, "utf8")) as T;
  console.warn(`${path} absent : étape sautée.`);
  return undefined;
}

async function main() {
  // Les deux pilotes (Neon, PGlite) exposent la même API de requêtes.
  const db = (await getDb()) as unknown as Parameters<typeof seedPolities>[0];
  const target = process.env.DATABASE_URL ? "Neon" : "PGlite";

  const polities = readBuild<Polity[]>("polities.json");
  if (polities) console.info(`${await seedPolities(db, polities)} dynasties chargées (${target}).`);

  const graph = readBuild<Graph>("graph.json");
  if (graph) {
    const loaded = await seedGraph(db, graph);
    console.info(
      `${loaded.entities} souverains, événements et lieux, ${loaded.relations} relations chargés (${target}).`,
    );
  }

  // Ménage : seulement si les deux listes complètes sont là (sinon tout serait orphelin).
  if (polities && graph) {
    const keep = [...polities.map((p) => p.wikidataId), ...graph.entities.map((e) => e.wikidataId)];
    const removed = await removeOrphans(db, keep);
    if (removed > 0)
      console.info(`${removed} entités qui ne sont plus dans le pipeline supprimées.`);
  }

  const enrichment = readBuild<Enrichment>("wikipedia.json");
  if (enrichment) {
    const loaded = await seedWikipedia(db, enrichment);
    console.info(`${loaded.texts} résumés et ${loaded.media} images chargés (${target}).`);
  }

  const sources = readSources(readFileSync("data/curated/sources.yaml", "utf8"));
  console.info(`${await seedSources(db, sources)} ouvrages de référence chargés (${target}).`);
  const disputeList = readBuild<DisputeRecord[]>("disputes.json");
  if (disputeList)
    console.info(`${await seedDisputes(db, disputeList)} dates disputées chargées (${target}).`);

  const territories = readBuild<{ features: Territory[] }>("territories.geojson");
  if (territories)
    console.info(
      `${await seedTerritories(db, territories.features)} territoires chargés (${target}).`,
    );
}

main().then(
  () => process.exit(0),
  (error) => {
    console.error(error);
    process.exit(1);
  },
);
