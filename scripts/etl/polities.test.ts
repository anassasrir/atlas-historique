import { readFileSync } from "node:fs";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { asc, eq, inArray } from "drizzle-orm";
import { beforeAll, describe, expect, it } from "vitest";
import { createPglite } from "../../src/db/pglite";
import * as schema from "../../src/db/schema";
import { entities } from "../../src/db/schema";
import { buildPolity, readCuratedPolities, type Polity } from "./polities";
import { seedPolities } from "./seed-polities";
import type { WbEntity } from "./wikidata/entities";

const fixture = JSON.parse(
  readFileSync("scripts/etl/wikidata/fixtures/wbgetentities.json", "utf8"),
) as { entities: Record<string, WbEntity> };

describe("polities.csv", () => {
  const curated = readCuratedPolities(readFileSync("data/curated/polities.csv", "utf8"));

  it("le fichier versionné est valide et couvre les dynasties témoins", () => {
    expect(curated.length).toBeGreaterThanOrEqual(44);
    const slugs = curated.map((p) => p.slug);
    for (const slug of [
      "rashidun",
      "omeyyades",
      "abbassides",
      "almoravides",
      "ottomans",
      "moghols",
      "empire-byzantin",
      "royaume-de-france",
      "saint-empire-romain-germanique",
      "empire-inca",
      "empire-azteque",
      "cites-etats-mayas",
      "empire-du-ghana",
      "royaume-de-koush",
      "carthage",
      "dynastie-tang",
      "empire-maurya",
      "goryeo",
    ])
      expect(slugs).toContain(slug);
    // Chaque dynastie appartient à un atlas construit (musulman, européen, africain, asiatique ou des
    // Amériques).
    const built = ["muslim", "european", "americas", "african", "asian"];
    expect(curated.every((p) => p.spheres.some((s) => built.includes(s)))).toBe(true);
  });

  it("rejette identifiants, slugs et sphères invalides ou en double", () => {
    const header = "wikidata_id,slug,subtype,spheres,note\n";
    expect(() => readCuratedPolities(`${header}X1,a,,muslim,\n`)).toThrow("identifiant");
    expect(() => readCuratedPolities(`${header}Q1,A b,,muslim,\n`)).toThrow("slug");
    expect(() => readCuratedPolities(`${header}Q1,a,,muslim,\nQ1,b,,muslim,\n`)).toThrow(
      "Q1 en double",
    );
    expect(() => readCuratedPolities(`${header}Q1,a,,muslim,\nQ2,a,,muslim,\n`)).toThrow(
      "slug a en double",
    );
    expect(() => readCuratedPolities(`${header}Q1,a,,martian,\n`)).toThrow("sphères");
    expect(() => readCuratedPolities(`${header}Q1,a,,,\n`)).toThrow("sphères");
    expect(() => readCuratedPolities("wikidata_id\n\n")).not.toThrow();
  });
});

describe("buildPolity", () => {
  const almoravides = {
    wikidataId: "Q75613",
    slug: "almoravides",
    subtype: "emirat",
    spheres: ["muslim" as const],
  };

  it("assemble la fiche depuis Wikidata", () => {
    const polity = buildPolity(almoravides, fixture.entities.Q75613!);
    expect(polity).toMatchObject({
      slug: "almoravides",
      name: { fr: "Almoravides", ar: "الدولة المرابطية" },
      startYear: 1040,
      endYear: 1147,
      startPrecision: "year",
      variants: { startYears: [], endYears: [] },
      wikipediaTitles: { fr: "Almoravides" },
    });
    expect(polity.searchText).toContain("almoravides");
    expect(polity.searchText).toContain("الدوله المرابطيه");
  });

  it("sans dates : années nulles ; dates divergentes : variantes gardées", () => {
    const bare = buildPolity(almoravides, { id: "Q75613" });
    expect(bare).toMatchObject({
      startYear: null,
      endYear: null,
      startPrecision: "year",
      name: {},
    });
    const time = (t: string) => ({
      rank: "normal" as const,
      mainsnak: {
        snaktype: "value" as const,
        property: "P571",
        datavalue: { type: "time", value: { time: t, precision: 9 } },
      },
    });
    const disputed = buildPolity(almoravides, {
      id: "Q75613",
      claims: {
        P571: [time("+1040-00-00T00:00:00Z"), time("+1056-00-00T00:00:00Z")],
        P576: [time("+1147-00-00T00:00:00Z")],
      },
    });
    expect(disputed.startYear).toBe(1040);
    expect(disputed.variants).toEqual({ startYears: [1040, 1056], endYears: [] });
  });
});

describe("seedPolities", () => {
  let db: ReturnType<typeof drizzle<typeof schema>>;
  const polity = (overrides: Partial<Polity> = {}): Polity => ({
    wikidataId: "Q75613",
    slug: "almoravides",
    subtype: "emirat",
    spheres: ["muslim", "african"],
    name: { fr: "Almoravides" },
    altNames: ["al-Murabitun"],
    startYear: 1040,
    startPrecision: "year",
    endYear: 1147,
    endPrecision: "year",
    variants: { startYears: [], endYears: [] },
    wikipediaTitles: {},
    searchText: "almoravides",
    ...overrides,
  });

  beforeAll(async () => {
    db = drizzle({ client: await createPglite(), schema });
    await migrate(db, { migrationsFolder: "drizzle" });
  });

  const snapshot = () =>
    db
      .select({
        slug: entities.slug,
        name: entities.name,
        startYear: entities.startYear,
        endYear: entities.endYear,
        spheres: entities.spheres,
        subtype: entities.subtype,
      })
      .from(entities)
      .where(eq(entities.kind, "polity"))
      .orderBy(asc(entities.slug));

  it("insère, puis rejoue à l'identique (idempotent)", async () => {
    const list = [
      polity(),
      polity({ wikidataId: "Q12536", slug: "abbassides", subtype: "", name: { fr: "Abbassides" } }),
    ];
    expect(await seedPolities(db as never, list)).toBe(2);
    const first = await snapshot();
    await seedPolities(db as never, list);
    expect(await snapshot()).toEqual(first);
    expect(first).toHaveLength(2);
    expect(first.find((r) => r.slug === "abbassides")?.subtype).toBeNull();
  });

  it("met à jour une dynastie existante sur son identifiant Wikidata", async () => {
    await seedPolities(db as never, [polity({ endYear: 1150, slug: "almoravides" })]);
    const rows = await snapshot();
    expect(rows).toHaveLength(2);
    expect(rows.find((r) => r.slug === "almoravides")?.endYear).toBe(1150);
  });

  it("rétablit le type d'une dynastie écrasée par erreur", async () => {
    await db.update(entities).set({ kind: "place" }).where(eq(entities.wikidataId, "Q75613"));
    await seedPolities(db as never, [polity()]);
    const [row] = await db.select().from(entities).where(eq(entities.wikidataId, "Q75613"));
    expect(row?.kind).toBe("polity");
  });

  it("un slug passe à la nouvelle entité quand l'identifiant Wikidata est corrigé", async () => {
    await seedPolities(db as never, [polity({ wikidataId: "Q7903", slug: "berghouata" })]);
    await seedPolities(db as never, [polity({ wikidataId: "Q808139", slug: "berghouata" })]);
    const rows = await db
      .select({ slug: entities.slug, wikidataId: entities.wikidataId })
      .from(entities)
      .where(inArray(entities.wikidataId, ["Q7903", "Q808139"]));
    expect(rows.find((r) => r.wikidataId === "Q808139")?.slug).toBe("berghouata");
    expect(rows.find((r) => r.wikidataId === "Q7903")?.slug).toMatch(/^berghouata~./);
  });

  it("ne fait rien sur une liste vide", async () => {
    expect(await seedPolities(db as never, [])).toBe(0);
  });
});
