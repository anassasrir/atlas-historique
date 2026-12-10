/**
 * Chargement des territoires Cliopatria : les formes du jeu `cliopatria` sont remplacées en bloc,
 * dans une transaction (une forme n'a pas d'identifiant stable dans la source). Rejouer donne la
 * même base. Les formes manuelles (`manual`) et des autres jeux ne sont pas touchées.
 */
import { and, eq, inArray } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { entities, territories } from "../../src/db/schema";
import type { Territory } from "./geo/cliopatria";

type AnyDb = PgDatabase<PgQueryResultHKT, Record<string, unknown>>;

const BATCH = 50;

export async function seedTerritories(db: AnyDb, features: readonly Territory[]): Promise<number> {
  const slugs = [
    ...new Set(features.flatMap((f) => [f.properties.slug, f.properties.overlord ?? ""])),
  ];
  const rows =
    slugs.length === 0
      ? []
      : await db
          .select({ id: entities.id, slug: entities.slug })
          .from(entities)
          .where(and(eq(entities.kind, "polity"), inArray(entities.slug, slugs)));
  const idBySlug = new Map(rows.map((r) => [r.slug, r.id]));

  const values = features.map((f) => {
    const polityId = idBySlug.get(f.properties.slug);
    if (!polityId)
      throw new Error(
        `Territoire de ${f.properties.slug} : dynastie absente de la base (lancer etl:seed des dynasties)`,
      );
    return {
      polityId,
      fromYear: f.properties.from,
      toYear: f.properties.to,
      control: f.properties.control,
      overlordId: f.properties.overlord ? (idBySlug.get(f.properties.overlord) ?? null) : null,
      geom: JSON.stringify(f.geometry),
      dataset: "cliopatria" as const,
      datasetRef: f.properties.ref,
      confidence: "moyenne" as const,
    };
  });

  await db.transaction(async (tx) => {
    await tx.delete(territories).where(eq(territories.dataset, "cliopatria"));
    for (let i = 0; i < values.length; i += BATCH)
      await tx.insert(territories).values(values.slice(i, i + BATCH));
  });
  return values.length;
}
