import { asc, eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { beforeAll, describe, expect, it } from "vitest";
import { createPglite } from "../../src/db/pglite";
import * as schema from "../../src/db/schema";
import { entities, relations } from "../../src/db/schema";
import type { Graph, GraphEntity } from "./graph";
import { seedGraph } from "./seed-graph";

const entity = (
  overrides: Partial<GraphEntity> & Pick<GraphEntity, "wikidataId" | "slug" | "kind">,
): GraphEntity => ({
  subtype: "lieu",
  name: { fr: overrides.slug },
  altNames: [],
  startYear: null,
  startPrecision: "year",
  endYear: null,
  endPrecision: "year",
  location: null,
  spheres: ["muslim"],
  searchText: overrides.slug,
  ...overrides,
});

const graph: Graph = {
  entities: [
    entity({
      wikidataId: "Q100",
      slug: "haroun-ar-rachid",
      kind: "figure",
      subtype: "souverain",
      startYear: 763,
    }),
    entity({ wikidataId: "Q1530", slug: "bagdad", kind: "place", location: [44.4, 33.3] }),
  ],
  relations: [
    {
      subject: "Q100",
      predicate: "rules",
      object: "Q12536",
      startYear: 786,
      endYear: 809,
      qualifier: { origin: "wikidata" },
    },
    {
      subject: "Q1530",
      predicate: "capital_of",
      object: "Q12536",
      startYear: 762,
      endYear: null,
      qualifier: { origin: "wikidata" },
    },
    {
      subject: "Q1530",
      predicate: "capital_of",
      object: "Q12536",
      startYear: 762,
      endYear: null,
      qualifier: { origin: "wikidata" },
    },
  ],
};

describe("seedGraph", () => {
  let db: ReturnType<typeof drizzle<typeof schema>>;

  beforeAll(async () => {
    db = drizzle({ client: await createPglite(), schema });
    await migrate(db, { migrationsFolder: "drizzle" });
    await db.insert(entities).values({
      kind: "polity",
      slug: "abbassides",
      wikidataId: "Q12536",
      name: { fr: "Abbassides" },
    });
  });

  const snapshot = async () => ({
    entities: await db
      .select({
        slug: entities.slug,
        kind: entities.kind,
        point: sql<string>`ST_AsText(${entities.location})`,
      })
      .from(entities)
      .orderBy(asc(entities.slug)),
    relations: await db
      .select({
        predicate: relations.predicate,
        start: relations.startYear,
        end: relations.endYear,
      })
      .from(relations)
      .orderBy(asc(relations.predicate)),
  });

  it("charge entités et relations (doublons fusionnés), puis rejoue à l'identique", async () => {
    expect(await seedGraph(db as never, graph)).toEqual({ entities: 2, relations: 2 });
    const first = await snapshot();
    expect(first.entities).toEqual([
      { slug: "abbassides", kind: "polity", point: null },
      { slug: "bagdad", kind: "place", point: "POINT(44.4 33.3)" },
      { slug: "haroun-ar-rachid", kind: "figure", point: null },
    ]);
    expect(first.relations).toEqual([
      { predicate: "rules", start: 786, end: 809 },
      { predicate: "capital_of", start: 762, end: null },
    ]);
    await seedGraph(db as never, graph);
    expect(await snapshot()).toEqual(first);
  });

  it("garde les relations saisies à la main et remplace celles de Wikidata", async () => {
    const [harun] = await db.select().from(entities).where(eq(entities.slug, "haroun-ar-rachid"));
    const [baghdad] = await db.select().from(entities).where(eq(entities.slug, "bagdad"));
    await db.insert(relations).values({
      subjectId: harun!.id,
      predicate: "born_in",
      objectId: baghdad!.id,
      qualifier: { origin: "manuel" },
    });
    await seedGraph(db as never, { ...graph, relations: graph.relations.slice(0, 1) });
    const rows = await db.select({ predicate: relations.predicate }).from(relations);
    expect(rows.map((r) => r.predicate).sort()).toEqual(["born_in", "rules"]);
  });

  it("ne change pas le type d'une entité existante (dynastie citée comme lieu)", async () => {
    await seedGraph(db as never, {
      entities: [entity({ wikidataId: "Q12536", slug: "califat-abbasside", kind: "place" })],
      relations: [],
    });
    const [row] = await db.select().from(entities).where(eq(entities.wikidataId, "Q12536"));
    expect(row).toMatchObject({ kind: "polity", slug: "abbassides" });
  });

  it("un slug peut passer d'une entité à l'autre d'un chargement au suivant", async () => {
    const battle = (wikidataId: string, slug: string) =>
      entity({ wikidataId, slug, kind: "event", subtype: "bataille" });
    await seedGraph(db as never, {
      entities: [battle("Q500", "bataille-d-iconium")],
      relations: [],
    });
    await seedGraph(db as never, {
      entities: [battle("Q501", "bataille-d-iconium"), battle("Q500", "bataille-d-iconium-1190")],
      relations: [],
    });
    const rows = await db
      .select({ wikidataId: entities.wikidataId, slug: entities.slug })
      .from(entities)
      .where(eq(entities.kind, "event"))
      .orderBy(asc(entities.wikidataId));
    expect(rows).toEqual([
      { wikidataId: "Q500", slug: "bataille-d-iconium-1190" },
      { wikidataId: "Q501", slug: "bataille-d-iconium" },
    ]);
    // Les entités hors du graphe retrouvent leur slug.
    const [harun] = await db.select().from(entities).where(eq(entities.wikidataId, "Q100"));
    expect(harun?.slug).toBe("haroun-ar-rachid");
  });

  it("refuse une relation vers une entité absente", async () => {
    await expect(
      seedGraph(db as never, {
        entities: [],
        relations: [
          {
            subject: "Q100",
            predicate: "rules",
            object: "Q9",
            startYear: 1,
            endYear: 2,
            qualifier: { origin: "wikidata" },
          },
        ],
      }),
    ).rejects.toThrow("entité absente");
  });
});
