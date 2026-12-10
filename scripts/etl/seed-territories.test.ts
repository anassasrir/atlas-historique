import { asc, eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { beforeAll, describe, expect, it } from "vitest";
import { createPglite } from "../../src/db/pglite";
import * as schema from "../../src/db/schema";
import { entities, territories } from "../../src/db/schema";
import type { Territory } from "./geo/cliopatria";
import { seedTerritories } from "./seed-territories";

const shape = (x: number): Territory["geometry"] => ({
  type: "Polygon",
  coordinates: [
    [
      [x, 0],
      [x + 1, 0],
      [x + 1, 1],
      [x, 1],
      [x, 0],
    ],
  ],
});

function territory(slug: string, from: number, overlord: string | null = null): Territory {
  return {
    type: "Feature",
    properties: {
      slug,
      from,
      to: from + 9,
      control: overlord ? "nominal" : "direct",
      overlord,
      overlordName: overlord,
      ref: slug,
    },
    geometry: shape(from / 100),
  };
}

describe("seedTerritories", () => {
  let db: ReturnType<typeof drizzle<typeof schema>>;

  beforeAll(async () => {
    db = drizzle({ client: await createPglite(), schema });
    await migrate(db, { migrationsFolder: "drizzle" });
    await db.insert(entities).values([
      { kind: "polity", slug: "ayyoubides", name: { fr: "Ayyoubides" } },
      { kind: "polity", slug: "abbassides", name: { fr: "Abbassides" } },
    ]);
  });

  const snapshot = () =>
    db
      .select({
        polity: entities.slug,
        from: territories.fromYear,
        control: territories.control,
        overlord: territories.overlordId,
        geom: sql<string>`ST_AsText(${territories.geom})`,
      })
      .from(territories)
      .innerJoin(entities, eq(entities.id, territories.polityId))
      .orderBy(asc(territories.fromYear));

  it("charge les formes avec leur suzerain, et rejoue à l'identique", async () => {
    const list = [territory("abbassides", 1200), territory("ayyoubides", 1210, "abbassides")];
    expect(await seedTerritories(db as never, list)).toBe(2);
    const first = await snapshot();
    expect(first).toHaveLength(2);
    const [abbasids] = await db.select().from(entities).where(eq(entities.slug, "abbassides"));
    expect(first[1]).toMatchObject({
      polity: "ayyoubides",
      control: "nominal",
      overlord: abbasids!.id,
    });
    expect(first[0]?.geom).toMatch(/^MULTIPOLYGON/);

    await seedTerritories(db as never, list);
    expect(await snapshot()).toEqual(first);
  });

  it("garde les formes manuelles et remplace celles de Cliopatria", async () => {
    const [ayyubids] = await db.select().from(entities).where(eq(entities.slug, "ayyoubides"));
    await db.insert(territories).values({
      polityId: ayyubids!.id,
      fromYear: 1,
      toYear: 2,
      geom: JSON.stringify(shape(0)),
      dataset: "manual",
    });
    await seedTerritories(db as never, [territory("abbassides", 1300)]);
    const rows = await db.select({ dataset: territories.dataset }).from(territories);
    expect(rows.map((r) => r.dataset).sort()).toEqual(["cliopatria", "manual"]);
  });

  it("vide les formes Cliopatria pour une liste vide, refuse une dynastie absente", async () => {
    expect(await seedTerritories(db as never, [])).toBe(0);
    expect(
      await db.select().from(territories).where(eq(territories.dataset, "cliopatria")),
    ).toHaveLength(0);
    await expect(seedTerritories(db as never, [territory("inconnue", 1200)])).rejects.toThrow(
      "absente de la base",
    );
  });
});
