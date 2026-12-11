/**
 * Chargement des textes et images : résumés et liens Wikipédia mis à jour sur `wikidata_id` ;
 * images venues de Commons remplacées en bloc dans une transaction (les images ajoutées à la main,
 * d'une autre source, ne sont pas touchées). Idempotent.
 */
import { inArray, like, sql } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { entities, media } from "../../src/db/schema";
import type { Enrichment } from "./enrich";
import { chunks } from "./seed-graph";

type AnyDb = PgDatabase<PgQueryResultHKT, Record<string, unknown>>;

export const COMMONS_PREFIX = "https://commons.wikimedia.org/";

export async function seedWikipedia(
  db: AnyDb,
  data: Enrichment,
): Promise<{ texts: number; media: number }> {
  for (const batch of chunks(data.texts))
    await db.execute(sql`
      UPDATE ${entities} AS e
      SET summary = v.summary::jsonb, wikipedia = v.wikipedia::jsonb, updated_at = now()
      FROM (VALUES ${sql.join(
        batch.map(
          (t) =>
            sql`(${t.wikidataId}, ${JSON.stringify(t.summary)}, ${JSON.stringify(t.wikipedia)})`,
        ),
        sql`, `,
      )}) AS v(wikidata_id, summary, wikipedia)
      WHERE e.wikidata_id = v.wikidata_id`);

  const idByWikidata = new Map<string, string>();
  for (const batch of chunks([...new Set(data.media.map((m) => m.wikidataId))], 1000))
    for (const row of await db
      .select({ id: entities.id, wikidataId: entities.wikidataId })
      .from(entities)
      .where(inArray(entities.wikidataId, batch)))
      idByWikidata.set(row.wikidataId!, row.id);

  const rows = data.media.map((m) => {
    const entityId = idByWikidata.get(m.wikidataId);
    if (!entityId) throw new Error(`Image de ${m.wikidataId} : entité absente de la base`);
    return {
      entityId,
      kind: m.kind,
      url: m.url,
      author: m.author,
      license: m.license,
      sourceUrl: m.sourceUrl,
      allowed: m.allowed,
    };
  });
  await db.transaction(async (tx) => {
    await tx.delete(media).where(like(media.sourceUrl, `${COMMONS_PREFIX}%`));
    for (const batch of chunks(rows)) await tx.insert(media).values(batch);
  });
  return { texts: data.texts.length, media: rows.length };
}
