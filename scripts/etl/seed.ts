/**
 * Dernière étape du pipeline : charge data/build/*.json dans la base.
 *
 *   pnpm etl:seed   # PGlite (.pglite/) en local, Neon si DATABASE_URL est défini
 *
 * Idempotent : relancer donne la même base. Arrêter `pnpm dev` avant : deux processus ne
 * peuvent pas ouvrir la même base PGlite.
 */
import { readFileSync } from "node:fs";
import { count, eq } from "drizzle-orm";
import { getDb } from "../../src/db";
import { entities } from "../../src/db/schema";
import type { Polity } from "./polities";
import { seedPolities } from "./seed-polities";

async function main() {
  const db = await getDb();
  const polities = JSON.parse(readFileSync("data/build/polities.json", "utf8")) as Polity[];
  // Les deux pilotes exposent la même API de requêtes ; le type commun est celui de seedPolities.
  const written = await seedPolities(db as Parameters<typeof seedPolities>[0], polities);
  const [total] = await (db as Parameters<typeof seedPolities>[0])
    .select({ n: count() })
    .from(entities)
    .where(eq(entities.kind, "polity"));
  console.info(
    `${written} dynasties chargées (${process.env.DATABASE_URL ? "Neon" : "PGlite"}), ${total?.n ?? 0} en base.`,
  );
}

main().then(
  () => process.exit(0),
  (error) => {
    console.error(error);
    process.exit(1);
  },
);
