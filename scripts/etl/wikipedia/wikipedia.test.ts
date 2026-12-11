import { asc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { createPglite } from "../../../src/db/pglite";
import * as schema from "../../../src/db/schema";
import { entities, media } from "../../../src/db/schema";
import { buildEnrichment, imageFiles, type Enrichment } from "../enrich";
import type { Cache } from "../lib/cache";
import { readOverrides } from "../overrides";
import { seedWikipedia } from "../seed-wikipedia";
import type { WbClaim, WbEntity } from "../wikidata/entities";
import {
  categoriesUrl,
  commonsUrl,
  fetchCommonsCategories,
  fetchCommonsFiles,
  plainText,
} from "./commons";
import { fetchPageImages, pageImagesUrl } from "./pageimages";
import { articleUrl, fetchSummaries, summariesUrl, type Summary } from "./summaries";

const memoryCache = (): Cache & { store: Record<string, unknown> } => {
  const store: Record<string, unknown> = {};
  return {
    store,
    read: <T>(k: string) => store[k] as T | undefined,
    write: (k, v) => void (store[k] = v),
  };
};
const file = (name: string): WbClaim => ({
  rank: "normal",
  mainsnak: { snaktype: "value", property: "P", datavalue: { type: "string", value: name } },
});

describe("résumés Wikipédia", () => {
  const response = {
    query: {
      normalized: [{ from: "almoravides", to: "Almoravides" }],
      redirects: [{ from: "Almoravides", to: "Almoravides (dynastie)" }],
      pages: [
        {
          title: "Almoravides (dynastie)",
          extract: "  Les Almoravides sont une dynastie berbère.  ",
          revisions: [{ revid: 123 }],
        },
        { title: "Inconnu", missing: true },
        { title: "Vide", extract: "", revisions: [{ revid: 9 }] },
      ],
    },
  };

  it("URL d'article et de requête", () => {
    expect(articleUrl("fr", "Siège d'Acre")).toBe(
      "https://fr.wikipedia.org/wiki/Si%C3%A8ge_d'Acre",
    );
    const url = summariesUrl("ar", ["A", "B"]);
    expect(url).toContain("https://ar.wikipedia.org/w/api.php?");
    expect(url).toContain("exintro=1");
    expect(url).toContain("titles=A%7CB");
  });

  it("suit normalisation et redirection, garde la révision, met en cache les absents", async () => {
    const cache = memoryCache();
    const getJson = vi.fn().mockResolvedValue(response);
    const titles = ["almoravides", "Inconnu", "Vide"];
    const result = await fetchSummaries("fr", titles, { getJson: getJson as never, cache });
    expect([...result.entries()]).toEqual([
      [
        "almoravides",
        {
          title: "Almoravides (dynastie)",
          url: "https://fr.wikipedia.org/wiki/Almoravides_(dynastie)",
          revisionId: 123,
          extract: "Les Almoravides sont une dynastie berbère.",
        },
      ],
    ]);
    expect(Object.values(cache.store).filter((v) => v === null)).toHaveLength(2);
    // Second passage : tout vient du cache, absents compris.
    await fetchSummaries("fr", titles, { getJson: getJson as never, cache });
    expect(getJson).toHaveBeenCalledTimes(1);
    await fetchSummaries("fr", titles, { getJson: getJson as never, cache, refresh: true });
    expect(getJson).toHaveBeenCalledTimes(2);
  });

  it("signale une réponse d'erreur", async () => {
    const getJson = vi.fn().mockResolvedValue({ error: { info: "maxlag" } });
    await expect(
      fetchSummaries("en", ["X"], { getJson: getJson as never, cache: memoryCache() }),
    ).rejects.toThrow("maxlag");
    const empty = vi.fn().mockResolvedValue({});
    await expect(
      fetchSummaries("en", ["X"], { getJson: empty as never, cache: memoryCache() }),
    ).rejects.toThrow("vide");
  });
});

describe("fichiers Commons", () => {
  const response = {
    query: {
      normalized: [{ from: "File:Tughra_of_Suleiman.svg", to: "File:Tughra of Suleiman.svg" }],
      pages: [
        {
          title: "File:Tughra of Suleiman.svg",
          imageinfo: [
            {
              url: "https://upload.wikimedia.org/full.svg",
              thumburl:
                "https://upload.wikimedia.org/800px.png?utm_source=commons.wikimedia.org&utm_campaign=imageinfo",
              descriptionurl: "https://commons.wikimedia.org/wiki/File:Tughra_of_Suleiman.svg",
              extmetadata: {
                LicenseShortName: { value: "Public domain" },
                Artist: { value: '<a href="//x">Unknown</a> &amp; atelier' },
              },
            },
          ],
        },
        {
          title: "File:Sans licence.jpg",
          imageinfo: [{ url: "u", descriptionurl: "d", extmetadata: {} }],
        },
        {
          title: "File:Credit.jpg",
          imageinfo: [
            {
              url: "https://upload.wikimedia.org/credit.jpg",
              descriptionurl: "https://commons.wikimedia.org/wiki/File:Credit.jpg",
              extmetadata: {
                LicenseShortName: { value: "CC BY-SA 4.0" },
                LicenseUrl: { value: "https://creativecommons.org/licenses/by-sa/4.0" },
                Credit: { value: "<span>Own work</span>" },
              },
            },
          ],
        },
        { title: "File:Absent.jpg", missing: true },
      ],
    },
  };

  it("texte brut des métadonnées", () => {
    expect(plainText("<b>Jean</b>&nbsp;Dupont &quot;J&#039;&lt;&gt;")).toBe("Jean Dupont \"J'<>");
    expect(plainText("<br/>")).toBeNull();
    expect(plainText(undefined)).toBeNull();
    expect(commonsUrl(["A.jpg"])).toContain("titles=File%3AA.jpg");
  });

  it("vignette, licence et auteur ; fichier sans licence omis ; cache", async () => {
    const cache = memoryCache();
    const getJson = vi.fn().mockResolvedValue(response);
    const files = ["Tughra_of_Suleiman.svg", "Sans licence.jpg", "Credit.jpg", "Absent.jpg"];
    const result = await fetchCommonsFiles(files, { getJson: getJson as never, cache });
    expect(result.get("Tughra_of_Suleiman.svg")).toEqual({
      file: "Tughra_of_Suleiman.svg",
      url: "https://upload.wikimedia.org/800px.png",
      descriptionUrl: "https://commons.wikimedia.org/wiki/File:Tughra_of_Suleiman.svg",
      license: "Public domain",
      licenseUrl: null,
      author: "Unknown & atelier",
    });
    expect(result.get("Credit.jpg")).toMatchObject({
      url: "https://upload.wikimedia.org/credit.jpg",
      author: "Own work",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    });
    expect(result.size).toBe(2);
    await fetchCommonsFiles(files, { getJson: getJson as never, cache });
    await fetchCommonsFiles(files, { getJson: getJson as never, cache, refresh: true });
    expect(getJson).toHaveBeenCalledTimes(2);
    const failing = vi.fn().mockResolvedValue({});
    await expect(
      fetchCommonsFiles(["X.jpg"], { getJson: failing as never, cache: memoryCache() }),
    ).rejects.toThrow("Commons");
  });
});

describe("overrides.yaml", () => {
  it("lit la liste et refuse identifiant, groupe et doublon invalides", () => {
    const ok = "no_figurative_images:\n  - wikidata_id: Q9458\n    group: prophete\n";
    expect([...readOverrides(ok).noFigurative]).toEqual(["Q9458"]);
    expect(readOverrides("").noFigurative.size).toBe(0);
    expect(() => readOverrides("no_figurative_images: 3")).toThrow("liste");
    expect(() =>
      readOverrides("no_figurative_images:\n  - wikidata_id: X\n    group: prophete\n"),
    ).toThrow("identifiant");
    expect(() =>
      readOverrides("no_figurative_images:\n  - wikidata_id: Q1\n    group: autre\n"),
    ).toThrow("groupe");
    expect(() => readOverrides(`${ok}  - wikidata_id: Q9458\n    group: prophete\n`)).toThrow(
      "double",
    );
  });
});

describe("buildEnrichment", () => {
  const entityMap = new Map<string, WbEntity>([
    [
      "Q75613",
      {
        id: "Q75613",
        sitelinks: { frwiki: { title: "Almoravides" }, arwiki: { title: "المرابطون" } },
        claims: { P41: [file("Flag.svg")] },
      },
    ],
    [
      "Q8467",
      {
        id: "Q8467",
        sitelinks: { enwiki: { title: "Umar" } },
        claims: { P18: [file("Umar.jpg")], P109: [file("Umar calligraphy.svg")] },
      },
    ],
    ["Q1", { id: "Q1", claims: { P18: [file("Absent.jpg")] } }],
    ["Q2", { id: "Q2", missing: "" }],
  ]);
  const summary = (title: string): Summary => ({
    title,
    url: `https://x/${title}`,
    revisionId: 1,
    extract: `Résumé ${title}`,
  });
  const commonsFile = (name: string) => ({
    file: name,
    url: `https://upload/${name}`,
    descriptionUrl: `https://commons.wikimedia.org/wiki/File:${name}`,
    license: "Public domain",
    licenseUrl: null,
    author: null,
  });

  it("images par type d'entité : armoiries avant drapeau, portrait et signature", () => {
    expect(
      imageFiles({ id: "Q", claims: { P41: [file("f")], P94: [file("a")] } }, "polity"),
    ).toEqual([{ file: "a", kind: "embleme" }]);
    expect(imageFiles(entityMap.get("Q8467")!, "figure")).toEqual([
      { file: "Umar.jpg", kind: "portrait" },
      { file: "Umar calligraphy.svg", kind: "calligraphie" },
    ]);
    expect(imageFiles({ id: "Q", claims: { P18: [file("p")] } }, "place")).toEqual([
      { file: "p", kind: "photo" },
    ]);
    expect(imageFiles({ id: "Q", claims: { P18: [file("e")] } }, "event")).toEqual([
      { file: "e", kind: "illustration" },
    ]);
    expect(imageFiles({ id: "Q" }, "event")).toEqual([]);
  });

  it("résumés par langue, images avec licence, décision 0005", () => {
    const result = buildEnrichment({
      targets: [
        { wikidataId: "Q75613", kind: "polity" },
        { wikidataId: "Q8467", kind: "figure" },
        { wikidataId: "Q1", kind: "place" },
        { wikidataId: "Q2", kind: "place" },
        { wikidataId: "Q3", kind: "place" },
      ],
      entities: entityMap,
      summaries: {
        fr: new Map([["Almoravides", summary("Almoravides")]]),
        en: new Map([["Umar", summary("Umar")]]),
        ar: new Map(),
      },
      files: new Map(
        ["Flag.svg", "Umar.jpg", "Umar calligraphy.svg"].map((n) => [n, commonsFile(n)]),
      ),
      noFigurative: new Set(["Q8467"]),
    });
    expect(result.texts).toEqual([
      {
        wikidataId: "Q75613",
        summary: { fr: "Résumé Almoravides" },
        wikipedia: { fr: { title: "Almoravides", url: "https://x/Almoravides", revisionId: 1 } },
      },
      {
        wikidataId: "Q8467",
        summary: { en: "Résumé Umar" },
        wikipedia: { en: { title: "Umar", url: "https://x/Umar", revisionId: 1 } },
      },
      { wikidataId: "Q1", summary: {}, wikipedia: {} },
    ]);
    expect(result.missingFiles).toEqual([{ wikidataId: "Q1", file: "Absent.jpg" }]);
    expect(result.media.map((m) => [m.wikidataId, m.kind, m.allowed])).toEqual([
      ["Q75613", "embleme", true],
      ["Q8467", "portrait", false],
      ["Q8467", "calligraphie", true],
    ]);
  });
});

describe("seedWikipedia", () => {
  let db: ReturnType<typeof drizzle<typeof schema>>;

  beforeAll(async () => {
    db = drizzle({ client: await createPglite(), schema });
    await migrate(db, { migrationsFolder: "drizzle" });
    await db.insert(entities).values([
      { kind: "polity", slug: "almoravides", wikidataId: "Q75613", name: { fr: "Almoravides" } },
      { kind: "figure", slug: "omar", wikidataId: "Q8467", name: { fr: "Omar" } },
    ]);
  });

  const data: Enrichment = {
    missingFiles: [],
    texts: [
      {
        wikidataId: "Q75613",
        summary: { fr: "Dynastie berbère, l'« empire » des deux rives." },
        wikipedia: {
          fr: { title: "Almoravides", url: "https://fr.wikipedia.org/wiki/A", revisionId: 7 },
        },
      },
      { wikidataId: "Q8467", summary: {}, wikipedia: {} },
    ],
    media: [
      {
        wikidataId: "Q8467",
        kind: "portrait",
        url: "https://upload.wikimedia.org/u.jpg",
        author: null,
        license: "Public domain",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:U.jpg",
        allowed: false,
      },
    ],
  };

  it("met à jour les textes, remplace les images Commons, garde les images manuelles", async () => {
    const [omar] = await db.select().from(entities).where(eq(entities.slug, "omar"));
    await db.insert(media).values({
      entityId: omar!.id,
      kind: "calligraphie",
      url: "/calligraphies/omar.svg",
      sourceUrl: "https://atlas.example/calligraphies",
    });
    expect(await seedWikipedia(db, data)).toEqual({ texts: 2, media: 1 });
    expect(await seedWikipedia(db, data)).toEqual({ texts: 2, media: 1 });

    const [almoravides] = await db
      .select({ summary: entities.summary, wikipedia: entities.wikipedia })
      .from(entities)
      .where(eq(entities.slug, "almoravides"));
    expect(almoravides).toEqual({
      summary: data.texts[0]!.summary,
      wikipedia: data.texts[0]!.wikipedia,
    });
    const rows = await db
      .select({ kind: media.kind, allowed: media.allowed })
      .from(media)
      .orderBy(asc(media.kind));
    expect(rows).toEqual([
      { kind: "portrait", allowed: false },
      { kind: "calligraphie", allowed: true },
    ]);
  });

  it("refuse une image d'entité absente", async () => {
    await expect(
      seedWikipedia(db, {
        texts: [],
        missingFiles: [],
        media: [{ ...data.media[0]!, wikidataId: "Q404" }],
      }),
    ).rejects.toThrow("Q404");
  });
});

describe("images de tête Wikipédia et catégories Commons", () => {
  it("image de tête : suit les redirections, met en cache les articles sans image", async () => {
    expect(pageImagesUrl("fr", ["A", "B"])).toContain("pilicense=free");
    const cache = memoryCache();
    const getJson = vi.fn().mockResolvedValue({
      query: {
        redirects: [{ from: "almoravides", to: "Almoravides" }],
        pages: [{ title: "Almoravides", pageimage: "Almoravid_Koubba.jpg" }, { title: "Sans" }],
      },
    });
    const result = await fetchPageImages("fr", ["almoravides", "Sans"], {
      getJson: getJson as never,
      cache,
    });
    expect([...result]).toEqual([["almoravides", "Almoravid Koubba.jpg"]]);
    await fetchPageImages("fr", ["almoravides", "Sans"], { getJson: getJson as never, cache });
    expect(getJson).toHaveBeenCalledTimes(1);
    await expect(
      fetchPageImages("en", ["X"], {
        getJson: vi.fn().mockResolvedValue({ error: { info: "maxlag" } }) as never,
        cache: memoryCache(),
      }),
    ).rejects.toThrow(/maxlag/);
  });

  it("catégories visibles de chaque fichier, sans préfixe, en cache", async () => {
    expect(categoriesUrl(["A.jpg"])).toContain("clshow=%21hidden");
    const cache = memoryCache();
    const getJson = vi.fn().mockResolvedValue({
      query: {
        normalized: [{ from: "File:a.jpg", to: "File:A.jpg" }],
        pages: [{ title: "File:A.jpg", categories: [{ title: "Category:Maps of Yemen" }] }],
      },
    });
    const result = await fetchCommonsCategories(["a.jpg", "b.jpg"], {
      getJson: getJson as never,
      cache,
    });
    expect(result.get("a.jpg")).toEqual(["Maps of Yemen"]);
    expect(result.get("b.jpg")).toEqual([]);
    await fetchCommonsCategories(["a.jpg"], { getJson: getJson as never, cache });
    expect(getJson).toHaveBeenCalledTimes(1);
    await expect(
      fetchCommonsCategories(["c.jpg"], {
        getJson: vi.fn().mockResolvedValue({}) as never,
        cache: memoryCache(),
      }),
    ).rejects.toThrow(/Commons/);
  });
});
