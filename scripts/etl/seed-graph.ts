/**
 * Chargement du graphe : entités (souverains, événements, lieux) insérées ou mises à jour sur
 * `wikidata_id` ; relations issues de Wikidata (`qualifier.origin = "wikidata"`) remplacées en bloc
 * dans une transaction. Les relations saisies à la main (autre origine) ne sont pas touchées.
 */
import { inArray, sql } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { entities, relations } from "../../src/db/schema";
import type { Graph } from "./graph";

type AnyDb = PgDatabase<PgQueryResultHKT, Record<string, unknown>>;

const BATCH = 200;

export function chunks<T>(list: readonly T[], size = BATCH): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out;
}

export async function seedGraph(
  db: AnyDb,
  graph: Graph,
): Promise<{ entities: number; relations: number }> {
  const excluded = (column: string) => sql.raw(`excluded.${column}`);
  // Un slug peut passer d'une entité à l'autre d'un chargement au suivant (homonymes départagés
  // autrement) : les slugs des entités venues de Wikidata sont d'abord libérés (suffixe provisoire),
  // puis chaque entité reprend le sien. Les entités saisies à la main gardent le leur.
  const kinds = [...new Set(graph.entities.map((e) => e.kind))];
  if (kinds.length > 0)
    await db
      .update(entities)
      .set({ slug: sql`${entities.slug} || '~' || ${entities.id}` })
      .where(sql`${entities.wikidataId} is not null and ${inArray(entities.kind, kinds)}`);
  for (const batch of chunks(graph.entities))
    await db
      .insert(entities)
      .values(
        batch.map((e) => ({
          kind: e.kind,
          subtype: e.subtype,
          slug: e.slug,
          wikidataId: e.wikidataId,
          name: e.name,
          altNames: e.altNames,
          startYear: e.startYear,
          endYear: e.endYear,
          startPrecision: e.startPrecision,
          endPrecision: e.endPrecision,
          location: e.location ? { x: e.location[0], y: e.location[1] } : null,
          spheres: e.spheres,
          searchText: e.searchText,
        })),
      )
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
          location: excluded("location"),
          spheres: excluded("spheres"),
          searchText: excluded("search_text"),
          updatedAt: sql`now()`,
        },
        // Une entité existante d'un autre type (une dynastie, par exemple) n'est pas écrasée.
        setWhere: sql`${entities.kind} = excluded.kind`,
      });

  // Entités non mises à jour (absentes du graphe, ou d'un autre type) : slug d'origine rendu s'il est libre.
  await db.execute(sql`
    update ${entities} e set slug = split_part(e.slug, '~', 1)
    where e.slug like '%~%' and not exists (
      select 1 from ${entities} o where o.kind = e.kind and o.slug = split_part(e.slug, '~', 1)
    )`);

  const ids = [...new Set(graph.relations.flatMap((r) => [r.subject, r.object]))];
  const idByWikidata = new Map<string, string>();
  for (const batch of chunks(ids, 1000))
    for (const row of await db
      .select({ id: entities.id, wikidataId: entities.wikidataId })
      .from(entities)
      .where(inArray(entities.wikidataId, batch)))
      if (row.wikidataId) idByWikidata.set(row.wikidataId, row.id);

  const values = graph.relations.map((r) => {
    const subjectId = idByWikidata.get(r.subject);
    const objectId = idByWikidata.get(r.object);
    if (!subjectId || !objectId)
      throw new Error(
        `Relation ${r.subject} ${r.predicate} ${r.object} : entité absente de la base`,
      );
    return {
      subjectId,
      predicate: r.predicate,
      objectId,
      startYear: r.startYear,
      endYear: r.endYear,
      qualifier: r.qualifier,
    };
  });
  // Doublons exacts (même sujet, prédicat, objet, début) : la contrainte d'unicité n'en garde qu'un.
  const unique = [
    ...new Map(
      values.map((v) => [`${v.subjectId}|${v.predicate}|${v.objectId}|${v.startYear}`, v]),
    ).values(),
  ];

  await db.transaction(async (tx) => {
    await tx.delete(relations).where(sql`${relations.qualifier}->>'origin' = 'wikidata'`);
    for (const batch of chunks(unique)) await tx.insert(relations).values(batch);
  });
  return { entities: graph.entities.length, relations: unique.length };
}
