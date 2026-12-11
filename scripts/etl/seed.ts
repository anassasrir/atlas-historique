/**
 * Dernière étape du pipeline : charge data/build/ dans la base, dans l'ordre des dépendances
 * (dynasties, souverains, événements et lieux, puis textes et images, puis territoires). Un fichier absent est sauté avec un avertissement.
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
import type { Enrichment } from "./enrich";
import { seedGraph } from "./seed-graph";
import type { Polity } from "./polities";
import { seedPolities } from "./seed-polities";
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

  const enrichment = readBuild<Enrichment>("wikipedia.json");
  if (enrichment) {
    const loaded = await seedWikipedia(db, enrichment);
    console.info(`${loaded.texts} résumés et ${loaded.media} images chargés (${target}).`);
  }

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
