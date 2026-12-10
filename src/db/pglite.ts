/**
 * PGlite (Postgres embarqué, WebAssembly) avec les extensions de la base de production :
 * PostGIS, pg_trgm, unaccent. Sert en développement local et dans les tests, sans Docker.
 */
import { PGlite } from "@electric-sql/pglite";
import { pg_trgm } from "@electric-sql/pglite/contrib/pg_trgm";
import { unaccent } from "@electric-sql/pglite/contrib/unaccent";
import { postgis } from "@electric-sql/pglite-postgis";

/** `dataDir` absent : base en mémoire (tests, build). */
export function createPglite(dataDir?: string): Promise<PGlite> {
  return PGlite.create({ dataDir, extensions: { postgis, pg_trgm, unaccent } });
}
