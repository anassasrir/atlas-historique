/**
 * Test d'intégration du schéma : migrations sur une base PGlite neuve (PostGIS, pg_trgm,
 * unaccent), puis écriture et lecture des cas qui comptent pour l'atlas.
 */
import { and, eq, gte, lte, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { beforeAll, describe, expect, it } from "vitest";
import { createPglite } from "./pglite";
import * as schema from "./schema";
import { entities, relations, territories } from "./schema";

let db: ReturnType<typeof drizzle<typeof schema>>;

// Rectangle grossier du Maghreb occidental et d'al-Andalus (lon, lat).
const ALMORAVID_SHAPE = JSON.stringify({
  type: "Polygon",
  coordinates: [
    [
      [-17, 20],
      [-1, 20],
      [-1, 42],
      [-17, 42],
      [-17, 20],
    ],
  ],
});

describe("schéma", () => {
  beforeAll(async () => {
    db = drizzle({ client: await createPglite(), schema });
    await migrate(db, { migrationsFolder: "drizzle" });
  });

  it("les extensions sont actives", async () => {
    const result = await db.execute<{ extname: string }>(
      sql`SELECT extname FROM pg_extension ORDER BY extname`,
    );
    expect(result.rows.map((r) => r.extname)).toEqual(
      expect.arrayContaining(["pg_trgm", "postgis", "unaccent"]),
    );
  });

  it("entité avec nom localisé et point PostGIS", async () => {
    const [marrakech] = await db
      .insert(entities)
      .values({
        kind: "place",
        subtype: "ville",
        slug: "marrakech",
        wikidataId: "Q101625",
        name: { fr: "Marrakech", ar: "مراكش" },
        startYear: 1070,
        startPrecision: "circa",
        location: { x: -7.99, y: 31.63 },
        spheres: ["muslim"],
        searchText: "marrakech مراكش",
      })
      .returning();
    expect(marrakech?.location).toEqual({ x: -7.99, y: 31.63 });
    expect(marrakech?.name.ar).toBe("مراكش");
  });

  it("slug unique par type d'entité", async () => {
    const values = { kind: "polity" as const, slug: "doublon", name: { fr: "A" } };
    await db.insert(entities).values(values);
    await expect(db.insert(entities).values(values)).rejects.toThrow();
  });

  it("territoire daté : filtre par année et requête spatiale", async () => {
    const [almoravids] = await db
      .insert(entities)
      .values({
        kind: "polity",
        slug: "almoravides",
        name: { fr: "Almoravides" },
        spheres: ["muslim"],
      })
      .returning();
    await db.insert(territories).values({
      polityId: almoravids!.id,
      fromYear: 1085,
      toYear: 1093,
      geom: ALMORAVID_SHAPE,
      dataset: "cliopatria",
      datasetRef: "Almoravid Dynasty",
    });

    const at = (year: number) =>
      db
        .select({ id: territories.id })
        .from(territories)
        .where(and(lte(territories.fromYear, year), gte(territories.toYear, year)));
    expect(await at(1090)).toHaveLength(1);
    expect(await at(1100)).toHaveLength(0);

    const result = await db.execute<{ inside: boolean; type: string }>(sql`
      SELECT ST_Contains(geom, ST_SetSRID(ST_MakePoint(-7.99, 31.63), 4326)) AS inside,
             GeometryType(geom) AS type
      FROM territories`);
    expect(result.rows[0]).toEqual({ inside: true, type: "MULTIPOLYGON" });
  });

  it("territoire auto-intersecté : rendu valide à l'écriture", async () => {
    const [polity] = await db
      .insert(entities)
      .values({ kind: "polity", slug: "noeud-papillon", name: { fr: "Test" } })
      .returning();
    // Nœud papillon : le contour se croise en (1, 1).
    const bowtie = JSON.stringify({
      type: "Polygon",
      coordinates: [
        [
          [0, 0],
          [2, 2],
          [2, 0],
          [0, 2],
          [0, 0],
        ],
      ],
    });
    const [row] = await db
      .insert(territories)
      .values({ polityId: polity!.id, fromYear: 1, toYear: 2, geom: bowtie, dataset: "manual" })
      .returning({ id: territories.id });
    const result = await db.execute<{ valid: boolean; type: string; area: number }>(sql`
      SELECT ST_IsValid(geom) AS valid, GeometryType(geom) AS type, ST_Area(geom) AS area
      FROM territories WHERE id = ${row!.id}`);
    expect(result.rows[0]).toEqual({ valid: true, type: "MULTIPOLYGON", area: 2 });
  });

  it("relation datée : le souverain à une année", async () => {
    const [youssef] = await db
      .insert(entities)
      .values({
        kind: "figure",
        slug: "youssef-ben-tachfine",
        name: { fr: "Youssef ben Tachfine" },
      })
      .returning();
    const [polity] = await db.select().from(entities).where(eq(entities.slug, "almoravides"));
    await db.insert(relations).values({
      subjectId: youssef!.id,
      predicate: "rules",
      objectId: polity!.id,
      qualifier: { title: { fr: "Émir" } },
      startYear: 1061,
      endYear: 1106,
    });

    const rulers = await db
      .select({ slug: entities.slug })
      .from(relations)
      .innerJoin(entities, eq(entities.id, relations.subjectId))
      .where(
        and(
          eq(relations.objectId, polity!.id),
          eq(relations.predicate, "rules"),
          lte(relations.startYear, 1099),
          gte(relations.endYear, 1099),
        ),
      );
    expect(rulers).toEqual([{ slug: "youssef-ben-tachfine" }]);
  });

  it("recherche floue (trigrammes) et sans accents", async () => {
    const result = await db.execute<{ slug: string }>(sql`
      SELECT slug FROM entities
      WHERE unaccent(search_text) % unaccent(${"Marrakesh"})
         OR search_text ILIKE ${"%مراكش%"}`);
    expect(result.rows.map((r) => r.slug)).toContain("marrakech");
  });
});
