import { readFileSync } from "node:fs";
import { asc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { beforeAll, describe, expect, it } from "vitest";
import { createPglite } from "../../src/db/pglite";
import * as schema from "../../src/db/schema";
import { disputes, entities, media, relations, sources } from "../../src/db/schema";
import {
  buildDisputes,
  renderReport,
  runCheck,
  timelineGaps,
  WITNESSES,
  DRAWN_BY,
  type DisputeRecord,
} from "./check";
import type { TerritoryProperties } from "./geo/cliopatria";
import type { Graph, GraphEntity } from "./graph";
import { readOverrides } from "./overrides";
import { applyDateOverrides, applyNameOverrides, type Polity } from "./polities";
import { removeOrphans, seedDisputes, seedSources } from "./seed-reference";
import { readSources, type Source } from "./sources";

const polity = (overrides: Partial<Polity> = {}): Polity => ({
  wikidataId: "Q180114",
  slug: "ayyoubides",
  subtype: "sultanat",
  spheres: ["muslim"],
  name: { fr: "Ayyoubides" },
  altNames: [],
  startYear: 1171,
  startPrecision: "year",
  endYear: 1341,
  endPrecision: "year",
  variants: { startYears: [], endYears: [] },
  wikipediaTitles: {},
  searchText: "ayyoubides",
  ...overrides,
});
const shape = (slug: string, from: number, to: number): TerritoryProperties => ({
  slug,
  from,
  to,
  control: "direct",
  overlord: null,
  overlordName: null,
  ref: slug,
});
const figure = (wikidataId: string, overrides: Partial<GraphEntity> = {}): GraphEntity => ({
  kind: "figure",
  subtype: "souverain",
  wikidataId,
  slug: wikidataId.toLowerCase(),
  name: { fr: wikidataId, ar: wikidataId },
  altNames: [],
  startYear: null,
  startPrecision: "year",
  endYear: null,
  endPrecision: "year",
  location: null,
  spheres: ["muslim"],
  searchText: "",
  ...overrides,
});

describe("fichiers éditoriaux", () => {
  it("sources.yaml et overrides.yaml versionnés sont valides et cohérents", () => {
    const list = readSources(readFileSync("data/curated/sources.yaml", "utf8"));
    const slugs = new Set(list.map((s) => s.slug));
    expect(slugs).toContain("bosworth-nid");
    expect(slugs).toContain("wikidata");
    expect(slugs).toContain("cliopatria");
    const { dates } = readOverrides(readFileSync("data/curated/overrides.yaml", "utf8"));
    expect(dates.length).toBeGreaterThan(0);
    for (const d of dates) expect(slugs).toContain(d.source);
  });

  it("sources.yaml : rejette liste, slug, doublon, type et titre invalides", () => {
    expect(() => readSources("slug: x")).toThrow("liste");
    expect(() => readSources("- slug: X\n  kind: encyclopedie\n  title: { en: A }")).toThrow(
      "slug",
    );
    const ok = "- slug: a\n  kind: encyclopedie\n  title: { en: A }\n";
    expect(readSources(ok)[0]).toMatchObject({ slug: "a", author: null, url: null });
    expect(readSources("")).toEqual([]);
    expect(() => readSources(ok + ok)).toThrow("double");
    expect(() => readSources("- slug: a\n  kind: blog\n  title: { en: A }")).toThrow("type");
    expect(() => readSources("- slug: a\n  kind: encyclopedie")).toThrow("titre");
  });

  it("overrides.yaml : rejette les dates invalides", () => {
    const date = (fields: string) => `dates:\n  - wikidata_id: Q1\n${fields}`;
    const valid = "    field: end_year\n    value: 1250\n    source: bosworth-nid\n";
    expect(readOverrides(date(valid)).dates).toEqual([
      { wikidataId: "Q1", field: "end_year", value: 1250, source: "bosworth-nid", note: "" },
    ]);
    expect(() => readOverrides("dates: 3")).toThrow("liste");
    expect(() => readOverrides(date(valid.replace("end_year", "fin")))).toThrow("champ");
    expect(() => readOverrides(date(valid.replace("1250", "vers 1250")))).toThrow("année");
    expect(() => readOverrides(date(valid.replace("    source: bosworth-nid\n", "")))).toThrow(
      "source",
    );
    expect(() => readOverrides(`${date(valid)}  - wikidata_id: Q1\n${valid}`)).toThrow("double");
  });
});

describe("applyDateOverrides", () => {
  const override = {
    wikidataId: "Q180114",
    field: "end_year" as const,
    value: 1250,
    source: "bosworth-nid",
    note: "Hama",
  };

  it("remplace la date et garde la valeur de Wikidata", () => {
    const [p] = applyDateOverrides([polity()], [override], new Set(["bosworth-nid"]));
    expect(p).toMatchObject({
      endYear: 1250,
      overrides: [
        {
          field: "end_year",
          value: 1250,
          source: "bosworth-nid",
          note: "Hama",
          wikidataValue: 1341,
        },
      ],
    });
    const [s] = applyDateOverrides(
      [polity({ startPrecision: "century" })],
      [{ ...override, field: "start_year", value: 1174 }],
      new Set(["bosworth-nid"]),
    );
    expect(s).toMatchObject({ startYear: 1174, startPrecision: "year" });
  });

  it("refuse une dynastie absente ou une source inconnue", () => {
    expect(() => applyDateOverrides([], [override], new Set(["bosworth-nid"]))).toThrow("absent");
    expect(() => applyDateOverrides([polity()], [override], new Set())).toThrow("source");
  });
});

describe("noms officiels", () => {
  const names = `names:
  - wikidata_id: Q794
    fr: République islamique d'Iran
    en: Islamic Republic of Iran
    ar: جمهورية إيران الإسلامية
    source: unterm
`;

  it("lit les noms et refuse une langue, une source ou un doublon manquants", () => {
    expect(readOverrides(names).names).toEqual([
      {
        wikidataId: "Q794",
        name: {
          fr: "République islamique d'Iran",
          en: "Islamic Republic of Iran",
          ar: "جمهورية إيران الإسلامية",
        },
        source: "unterm",
      },
    ]);
    expect(() => readOverrides(names.replace(/    ar: .*\n/, ""))).toThrow("nom ar");
    expect(() => readOverrides(names.replace("    source: unterm\n", ""))).toThrow("source");
    expect(() => readOverrides(names + names.replace("names:\n", ""))).toThrow("double");
  });

  it("remplace le nom, garde l'ancien libellé pour la recherche", () => {
    const { names: list } = readOverrides(names);
    const iran = polity({ wikidataId: "Q794", name: { fr: "Iran", en: "Iran" }, altNames: [] });
    const [p, other] = applyNameOverrides([iran, polity()], list, new Set(["unterm"]));
    expect(p?.name.fr).toBe("République islamique d'Iran");
    expect(p?.altNames).toEqual(["Iran"]);
    expect(p?.searchText).toContain("iran");
    expect(other).toEqual(polity());
    expect(() => applyNameOverrides([], list, new Set(["unterm"]))).toThrow("absent");
    expect(() => applyNameOverrides([iran], list, new Set())).toThrow("source");
  });
});

describe("contrôle", () => {
  it("dates disputées : correction, variantes de Wikidata, écart avec les formes", () => {
    const corrected = applyDateOverrides(
      [polity()],
      [
        {
          wikidataId: "Q180114",
          field: "end_year",
          value: 1250,
          source: "bosworth-nid",
          note: "Hama",
        },
      ],
      new Set(["bosworth-nid"]),
    );
    const list = buildDisputes(
      [
        ...corrected,
        polity({
          wikidataId: "Q940123",
          slug: "rostemides",
          startYear: 767,
          endYear: null,
          variants: { startYears: [767, 777], endYears: [] },
        }),
        polity({ wikidataId: "Q205718", slug: "zirides", startYear: 972, endYear: 1148 }),
      ],
      [shape("ayyoubides", 1174, 1250), shape("zirides", 1056, 1150)],
    );
    expect(list).toEqual([
      {
        wikidataId: "Q180114",
        slug: "ayyoubides",
        field: "end_year",
        variants: [
          { value: "1250", source: "bosworth-nid" },
          { value: "1341", source: "wikidata" },
        ],
        note: { fr: "Hama" },
      },
      {
        wikidataId: "Q940123",
        slug: "rostemides",
        field: "start_year",
        variants: [
          { value: "767", source: "wikidata" },
          { value: "777", source: "wikidata" },
        ],
        note: {},
      },
      {
        wikidataId: "Q205718",
        slug: "zirides",
        field: "start_year",
        variants: [
          { value: "972", source: "wikidata" },
          { value: "1056", source: "cliopatria" },
        ],
        note: { fr: "Les formes de Cliopatria commencent en 1056." },
      },
    ]);
  });

  it("périodes sans forme d'une dynastie", () => {
    expect(timelineGaps([])).toEqual([]);
    expect(
      timelineGaps([shape("a", 800, 850), shape("a", 900, 950), shape("a", 940, 955)]),
    ).toEqual([{ from: 851, to: 899 }]);
    expect(timelineGaps([shape("a", 800, 850), shape("a", 855, 900)])).toEqual([]);
  });

  const graph: Graph = {
    entities: [
      figure("Q1"),
      figure("Q2", { kind: "event", name: { en: "Battle" }, location: null }),
      figure("Q3", { kind: "place", name: {}, location: [1, 2] }),
    ],
    relations: [
      {
        subject: "Q1",
        predicate: "rules",
        object: "Q12490507",
        startYear: 632,
        endYear: 634,
        qualifier: {},
      },
      {
        subject: "Q3",
        predicate: "capital_of",
        object: "Q12490507",
        startYear: null,
        endYear: null,
        qualifier: {},
      },
    ],
  };
  const report = runCheck({
    polities: [
      polity({ wikidataId: "Q12490507", slug: "rashidun", startYear: 632, endYear: 661 }),
      polity({ wikidataId: "Q79965", slug: "horde-d-or", startYear: 1243, endYear: 1502 }),
    ],
    graph,
    territories: [shape("rashidun", 632, 661)],
    enrichment: {
      texts: [
        { wikidataId: "Q12490507", summary: { fr: "R", en: "R" }, wikipedia: {} },
        { wikidataId: "Q2", summary: {}, wikipedia: {} },
      ],
      media: [],
      missingFiles: [{ wikidataId: "Q3", file: "Absent.jpg" }],
    },
  });

  it("bilan : témoins bloquants, langues, positions, images", () => {
    expect(report.polities).toEqual([
      {
        slug: "rashidun",
        witness: true,
        shapes: 1,
        rulers: 1,
        summaries: { fr: true, en: true, ar: false },
        gaps: [],
      },
      {
        slug: "horde-d-or",
        witness: false,
        shapes: 0,
        rulers: 0,
        summaries: { fr: false, en: false, ar: false },
        gaps: [],
      },
    ]);
    // Seule la dynastie témoin de la liste compte ; les autres témoins sont absents de l'exemple.
    expect(report.blocking).toHaveLength(WITNESSES.length - 1);
    expect(report.blocking[0]).toBe("omeyyades : dynastie témoin absente de polities.csv");
    expect(report.counts).toEqual({ figure: 1, event: 1, place: 1 });
    expect(report.missingNames).toEqual({
      fr: { figure: 0, event: 1, place: 1 },
      ar: { figure: 0, event: 1, place: 1 },
    });
    expect(report.missingSummaries).toEqual({ fr: 1, en: 1, ar: 2, all: 1 });
    expect(report.withoutLocation).toEqual([{ wikidataId: "Q2", name: "Battle", kind: "event" }]);
  });

  it("une forme prolongée après la date de fin compte dans les disputes (AV-3-009)", () => {
    const omeyyades = [
      polity({ wikidataId: "Q8575", slug: "omeyyades", startYear: 661, endYear: 750 }),
    ];
    const cut = { slug: "omeyyades", end: 750, sourceEnd: 790, flagged: 2 };
    expect(buildDisputes(omeyyades, [shape("omeyyades", 661, 750)])).toEqual([]);
    expect(buildDisputes(omeyyades, [shape("omeyyades", 661, 750)], [cut])).toEqual([
      expect.objectContaining({
        field: "end_year",
        variants: [
          { value: "750", source: "wikidata" },
          { value: "790", source: "cliopatria" },
        ],
      }),
    ]);
    const report = runCheck({
      polities: omeyyades,
      graph: { entities: [], relations: [] },
      territories: [shape("omeyyades", 661, 750)],
      enrichment: { texts: [], media: [], missingFiles: [] },
      beyond: [cut],
    });
    expect(report.beyond).toEqual([cut]);
    const text = renderReport(report);
    expect(text).toContain("- Dynasties aux formes prolongées après leur date de fin : 1");
    expect(text).toContain("| omeyyades | 750 | 790 | 2 |");
  });

  it("une entrée dessinée par ses dynasties compte leurs formes (DRAWN_BY)", () => {
    const delhi = runCheck({
      polities: [
        polity({
          wikidataId: "Q229411",
          slug: "sultanat-de-delhi",
          startYear: 1206,
          endYear: 1526,
        }),
      ],
      graph: { entities: [], relations: [] },
      territories: [shape("khaljis", 1294, 1325), shape("lodis", 1453, 1528)],
      enrichment: { texts: [], media: [], missingFiles: [] },
    });
    expect(delhi.polities[0]).toMatchObject({ slug: "sultanat-de-delhi", shapes: 2 });
    expect(delhi.blocking).not.toContain("sultanat-de-delhi : aucune forme");
    expect(DRAWN_BY["sultanat-de-delhi"]).toContain("khaljis");
  });

  it("rapport lisible", () => {
    const text = renderReport(report);
    expect(text).toContain("## Manques bloquants");
    expect(text).toContain("| rashidun | oui | 1 | 1 | oui | oui | **non** |  |");
    expect(text).toContain("| horde-d-or |  | **0** | **0** |");
    expect(text).toContain("[Q2](https://www.wikidata.org/wiki/Q2) Battle (bataille)");
    expect(text).toContain("« Absent.jpg »");
    const clean = renderReport({
      ...report,
      blocking: [],
      disputes: [
        {
          wikidataId: "Q1",
          slug: "x",
          field: "end_year",
          variants: [{ value: "1", source: "s" }],
          note: {},
        },
      ],
      withoutLocation: [{ wikidataId: "Q3", name: "Lieu", kind: "place" }],
    });
    expect(clean).toContain("Manques bloquants (dynasties témoins) : aucun");
    expect(clean).not.toContain("## Manques bloquants");
    expect(clean).toContain("| x ([Q1](https://www.wikidata.org/wiki/Q1)) | end_year | 1 (s) |  |");
    expect(clean).toContain("Lieu (lieu)");
  });
});

describe("chargement des références", () => {
  let db: ReturnType<typeof drizzle<typeof schema>>;
  const list: Source[] = readSources(
    "- slug: bosworth-nid\n  kind: etude_moderne\n  title: { en: NID }\n- slug: wikidata\n  kind: jeu_de_donnees\n  title: { en: Wikidata }\n",
  );
  const disputeList: DisputeRecord[] = [
    {
      wikidataId: "Q180114",
      slug: "ayyoubides",
      field: "end_year",
      variants: [
        { value: "1250", source: "bosworth-nid" },
        { value: "1341", source: "wikidata" },
      ],
      note: { fr: "Hama" },
    },
  ];

  beforeAll(async () => {
    db = drizzle({ client: await createPglite(), schema });
    await migrate(db, { migrationsFolder: "drizzle" });
    await db.insert(entities).values([
      { kind: "polity", slug: "ayyoubides", wikidataId: "Q180114", name: { fr: "Ayyoubides" } },
      { kind: "polity", slug: "empire-cherifien", wikidataId: "Q12183875", name: { fr: "E" } },
      { kind: "figure", slug: "saisie-manuelle", name: { fr: "Manuel" } },
    ]);
  });

  it("ouvrages et dates disputées, idempotents", async () => {
    expect(await seedSources(db, [])).toBe(0);
    expect(await seedSources(db, list)).toBe(2);
    expect(await seedSources(db, [{ ...list[0]!, edition: "EUP, 1996" }, list[1]!])).toBe(2);
    expect(
      await db
        .select({ slug: sources.slug, edition: sources.edition })
        .from(sources)
        .orderBy(asc(sources.slug)),
    ).toEqual([
      { slug: "bosworth-nid", edition: "EUP, 1996" },
      { slug: "wikidata", edition: null },
    ]);
    expect(await seedDisputes(db, disputeList)).toBe(1);
    expect(await seedDisputes(db, disputeList)).toBe(1);
    const [row] = await db.select().from(disputes);
    expect(row).toMatchObject({ field: "end_year", note: { fr: "Hama" } });
    expect(row!.variants.map((v) => v.value)).toEqual(["1250", "1341"]);
  });

  it("refuse une entité ou une source inconnue", async () => {
    await expect(seedDisputes(db, [{ ...disputeList[0]!, wikidataId: "Q404" }])).rejects.toThrow(
      "Q404",
    );
    await expect(
      seedDisputes(db, [{ ...disputeList[0]!, variants: [{ value: "1", source: "inconnue" }] }]),
    ).rejects.toThrow("inconnue");
  });

  it("supprime les entités Wikidata sorties du pipeline, garde les saisies manuelles", async () => {
    const [cherifien] = await db
      .select()
      .from(entities)
      .where(eq(entities.slug, "empire-cherifien"));
    const [ayyoubides] = await db.select().from(entities).where(eq(entities.slug, "ayyoubides"));
    await db.insert(relations).values({
      subjectId: cherifien!.id,
      predicate: "participant",
      objectId: ayyoubides!.id,
    });
    await db.insert(media).values({ entityId: cherifien!.id, kind: "embleme", url: "u" });
    expect(await removeOrphans(db, ["Q180114"])).toBe(1);
    expect(await removeOrphans(db, ["Q180114"])).toBe(0);
    expect(
      (await db.select({ slug: entities.slug }).from(entities).orderBy(asc(entities.slug))).map(
        (e) => e.slug,
      ),
    ).toEqual(["ayyoubides", "saisie-manuelle"]);
    expect(await db.select().from(relations)).toEqual([]);
    expect(await db.select().from(media)).toEqual([]);
  });
});
