/**
 * Chargement des références et du ménage :
 * - `sources` : ouvrages de sources.yaml, insérés ou mis à jour sur `slug` ;
 * - `disputes` : dates disputées produites par etl:check, remplacées en bloc (toutes viennent
 *   de fichiers versionnés) ;
 * - entités orphelines : une entité venue de Wikidata qui n'est plus dans les fichiers du pipeline
 *   est supprimée (ses relations, images et débats suivent par cascade). Les entités saisies à la
 *   main (sans identifiant Wikidata) ne sont jamais touchées.
 */
import { and, inArray, isNotNull, sql } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { disputes, entities, sources } from "../../src/db/schema";
import type { DisputeRecord } from "./check";
import { chunks } from "./seed-graph";
import type { Source } from "./sources";

type AnyDb = PgDatabase<PgQueryResultHKT, Record<string, unknown>>;

export async function seedSources(db: AnyDb, list: readonly Source[]): Promise<number> {
  if (list.length === 0) return 0;
  const excluded = (column: string) => sql.raw(`excluded.${column}`);
  await db
    .insert(sources)
    .values([...list])
    .onConflictDoUpdate({
      target: sources.slug,
      set: {
        kind: excluded("kind"),
        author: excluded("author"),
        title: excluded("title"),
        originalDate: excluded("original_date"),
        edition: excluded("edition"),
        isbn: excluded("isbn"),
        url: excluded("url"),
        license: excluded("license"),
        updatedAt: sql`now()`,
      },
    });
  return list.length;
}

export async function seedDisputes(db: AnyDb, list: readonly DisputeRecord[]): Promise<number> {
  const sourceIds = new Map(
    (await db.select({ id: sources.id, slug: sources.slug }).from(sources)).map((s) => [
      s.slug,
      s.id,
    ]),
  );
  const entityIds = new Map<string, string>();
  for (const batch of chunks([...new Set(list.map((d) => d.wikidataId))], 1000))
    for (const row of await db
      .select({ id: entities.id, wikidataId: entities.wikidataId })
      .from(entities)
      .where(inArray(entities.wikidataId, batch)))
      entityIds.set(row.wikidataId!, row.id);

  const rows = list.map((d) => {
    const entityId = entityIds.get(d.wikidataId);
    if (!entityId) throw new Error(`Dispute ${d.wikidataId} : entité absente de la base`);
    return {
      entityId,
      field: d.field,
      note: d.note,
      variants: d.variants.map((v) => {
        const sourceId = sourceIds.get(v.source);
        if (!sourceId) throw new Error(`Dispute ${d.wikidataId} : source « ${v.source} » inconnue`);
        return { value: v.value, sourceId };
      }),
    };
  });
  await db.transaction(async (tx) => {
    await tx.delete(disputes);
    for (const batch of chunks(rows)) await tx.insert(disputes).values(batch);
  });
  return rows.length;
}

/** Supprime les entités Wikidata absentes de `keep` ; renvoie leur nombre. */
export async function removeOrphans(db: AnyDb, keep: readonly string[]): Promise<number> {
  const kept = new Set(keep);
  const stale = (
    await db
      .select({ id: entities.id, wikidataId: entities.wikidataId })
      .from(entities)
      .where(isNotNull(entities.wikidataId))
  ).filter((e) => !kept.has(e.wikidataId!));
  for (const batch of chunks(
    stale.map((e) => e.id),
    1000,
  ))
    await db
      .delete(entities)
      .where(and(inArray(entities.id, batch), isNotNull(entities.wikidataId)));
  return stale.length;
}
