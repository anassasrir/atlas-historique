/**
 * Chargement des dynasties dans `entities` : insertion ou mise à jour sur `wikidata_id`,
 * donc idempotent. Les champs alimentés plus tard (résumés, Wikipédia, position) ne sont pas touchés.
 */
import { and, eq, inArray, notInArray, sql } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { entities } from "../../src/db/schema";
import type { Polity } from "./polities";

// Accepte la base Neon comme PGlite (mêmes requêtes, pilotes différents).
type AnyDb = PgDatabase<PgQueryResultHKT, Record<string, unknown>>;

export async function seedPolities(db: AnyDb, polities: readonly Polity[]): Promise<number> {
  if (polities.length === 0) return 0;
  const rows = polities.map((p) => ({
    kind: "polity" as const,
    subtype: p.subtype || null,
    slug: p.slug,
    wikidataId: p.wikidataId,
    name: p.name,
    altNames: p.altNames,
    startYear: p.startYear,
    endYear: p.endYear,
    startPrecision: p.startPrecision,
    endPrecision: p.endPrecision,
    spheres: p.spheres,
    searchText: p.searchText,
  }));
  // Une dynastie dont l'identifiant Wikidata change (correction de polities.csv) laisse en base
  // l'ancienne entité : son slug est libéré (suffixe provisoire « ~id ») pour la nouvelle.
  await db
    .update(entities)
    .set({ slug: sql`${entities.slug} || '~' || ${entities.id}` })
    .where(
      and(
        eq(entities.kind, "polity"),
        inArray(
          entities.slug,
          rows.map((r) => r.slug),
        ),
        notInArray(
          entities.wikidataId,
          rows.map((r) => r.wikidataId),
        ),
      ),
    );
  const excluded = (column: string) => sql.raw(`excluded.${column}`);
  await db
    .insert(entities)
    .values(rows)
    .onConflictDoUpdate({
      target: entities.wikidataId,
      set: {
        kind: excluded("kind"),
        subtype: excluded("subtype"),
        slug: excluded("slug"),
        name: excluded("name"),
        altNames: excluded("alt_names"),
        startYear: excluded("start_year"),
        endYear: excluded("end_year"),
        startPrecision: excluded("start_precision"),
        endPrecision: excluded("end_precision"),
        spheres: excluded("spheres"),
        searchText: excluded("search_text"),
        updatedAt: sql`now()`,
      },
    });
  return rows.length;
}
