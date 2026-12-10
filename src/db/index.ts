/**
 * Base de données.
 * - `DATABASE_URL` défini (Vercel) : Postgres Neon (pilote serverless).
 * - Sinon (développement local) : PGlite avec PostGIS, stocké dans `.pglite/`.
 *
 * `getDb()` est asynchrone : PGlite charge ses extensions au démarrage.
 */
import { Pool } from "@neondatabase/serverless";
import { drizzle as drizzleNeon } from "drizzle-orm/neon-serverless";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { createPglite } from "./pglite";
import * as schema from "./schema";

async function createDb() {
  const url = process.env.DATABASE_URL;
  if (url) return drizzleNeon({ client: new Pool({ connectionString: url }), schema });
  // Pendant `next build`, plusieurs processus chargent les pages : base en mémoire, aucune requête.
  const dataDir =
    process.env.NEXT_PHASE === "phase-production-build"
      ? undefined
      : (process.env.PGLITE_DATA_DIR ?? ".pglite");
  return drizzlePglite({ client: await createPglite(dataDir), schema });
}

export type Db = Awaited<ReturnType<typeof createDb>>;

const globalForDb = globalThis as unknown as { db?: Promise<Db> };

/** Une seule instance par processus : deux PGlite sur le même dossier s'ignorent. */
export function getDb(): Promise<Db> {
  return (globalForDb.db ??= createDb());
}
