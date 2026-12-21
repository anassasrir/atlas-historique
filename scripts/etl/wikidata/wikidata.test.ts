import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import type { Cache } from "../lib/cache";
import { entitiesUrl, fetchEntities, type WbClaim, type WbEntity } from "./entities";
import {
  aliases,
  bestClaims,
  labels,
  parseTime,
  pickYear,
  wikipediaTitles,
  yearsOf,
} from "./parse";

// Réponse réelle de wbgetentities (Almoravides, Rashidun), réduite aux propriétés P31, P571, P576.
const fixture = JSON.parse(
  readFileSync("scripts/etl/wikidata/fixtures/wbgetentities.json", "utf8"),
) as { entities: Record<string, WbEntity> };
const almoravids = fixture.entities.Q75613!;
const rashidun = fixture.entities.Q12490507!;

function timeClaim(
  time: string,
  precision: number,
  rank: WbClaim["rank"] = "normal",
  circa = false,
): WbClaim {
  return {
    rank,
    mainsnak: {
      snaktype: "value",
      property: "P",
      datavalue: { type: "time", value: { time, precision } },
    },
    ...(circa
      ? {
          qualifiers: {
            P1480: [
              {
                snaktype: "value",
                property: "P1480",
                datavalue: { type: "wikibase-entityid", value: { id: "Q5727902" } },
              },
            ],
          },
        }
      : {}),
  };
}

describe("parseTime", () => {
  it("lit l'année et la précision telles que saisies", () => {
    expect(parseTime({ time: "+1040-01-01T00:00:00Z", precision: 9 })).toEqual({
      year: 1040,
      precision: "year",
    });
    expect(parseTime({ time: "+0632-06-00T00:00:00Z", precision: 10 })).toEqual({
      year: 632,
      precision: "year",
    });
    expect(parseTime({ time: "+1050-00-00T00:00:00Z", precision: 8 })).toEqual({
      year: 1050,
      precision: "decade",
    });
    expect(parseTime({ time: "+1100-00-00T00:00:00Z", precision: 7 })).toEqual({
      year: 1100,
      precision: "century",
    });
    expect(parseTime({ time: "-0500-00-00T00:00:00Z", precision: 9 })).toEqual({
      year: -500,
      precision: "year",
    });
    expect(parseTime({ time: "+1000-00-00T00:00:00Z", precision: 9 }, true).precision).toBe(
      "circa",
    );
  });

  it("refuse une date illisible", () => {
    expect(() => parseTime({ time: "vers 1000", precision: 9 })).toThrow("illisible");
  });
});

describe("déclarations", () => {
  const entity: WbEntity = {
    id: "Q1",
    claims: {
      P571: [
        timeClaim("+1000-00-00T00:00:00Z", 9),
        timeClaim("+0990-00-00T00:00:00Z", 9, "preferred", true),
        timeClaim("+0950-00-00T00:00:00Z", 9, "deprecated"),
      ],
      P576: [timeClaim("+1100-00-00T00:00:00Z", 9), timeClaim("+1120-00-00T00:00:00Z", 9)],
    },
  };

  it("préfère le rang préféré et ignore les dépréciées", () => {
    expect(bestClaims(entity, "P571")).toHaveLength(1);
    expect(yearsOf(entity, "P571")).toEqual([{ year: 990, precision: "circa" }]);
    expect(bestClaims(entity, "P999")).toEqual([]);
  });

  it("retient la plus ancienne fondation et la plus récente fin", () => {
    expect(pickYear(entity, "P576", "latest")?.year).toBe(1120);
    expect(pickYear(entity, "P576", "earliest")?.year).toBe(1100);
    expect(pickYear(entity, "P999", "latest")).toBeUndefined();
  });
});

describe("lecture d'une entité réelle", () => {
  it("noms, alias, dates et liens Wikipédia des Almoravides", () => {
    expect(labels(almoravids)).toEqual({
      fr: "Almoravides",
      en: "Almoravid dynasty",
      ar: "الدولة المرابطية",
    });
    expect(aliases(almoravids).length).toBeGreaterThan(5);
    expect(pickYear(almoravids, "P571", "earliest")).toEqual({ year: 1040, precision: "year" });
    expect(pickYear(almoravids, "P576", "latest")).toEqual({ year: 1147, precision: "year" });
    expect(wikipediaTitles(almoravids)).toEqual({
      fr: "Almoravides",
      en: "Almoravid dynasty",
      ar: "الدولة المرابطية",
    });
  });

  it("une date au mois (Rashidun, juin 632, calendrier julien) donne l'année", () => {
    expect(pickYear(rashidun, "P571", "earliest")).toEqual({ year: 632, precision: "year" });
  });

  it("une entité sans libellés ni liens donne des objets vides", () => {
    expect(labels({ id: "Q2" })).toEqual({});
    expect(aliases({ id: "Q2" })).toEqual([]);
    expect(wikipediaTitles({ id: "Q2" })).toEqual({});
  });
});

describe("fetchEntities", () => {
  function memoryCache(
    initial: Record<string, unknown> = {},
  ): Cache & { store: Record<string, unknown> } {
    const store = { ...initial };
    return {
      store,
      read: <T>(key: string) => store[key] as T | undefined,
      write: (key, value) => {
        store[key] = value;
      },
    };
  }

  it("construit l'URL de l'API (langues, liens Wikipédia, maxlag)", () => {
    const url = new URL(entitiesUrl(["Q1", "Q2"]));
    expect(url.searchParams.get("ids")).toBe("Q1|Q2");
    expect(url.searchParams.get("languages")).toBe("fr|en|ar|mul");
    expect(url.searchParams.get("sitefilter")).toBe("frwiki|enwiki|arwiki");
    expect(url.searchParams.get("maxlag")).toBe("5");
  });

  it("lit le cache, télécharge le reste par lots de 50, gère redirections et suppressions", async () => {
    const ids = Array.from({ length: 60 }, (_, i) => `Q${i + 1}`);
    const cache = memoryCache({ Q1: { id: "Q1", labels: { fr: { value: "en cache" } } } });
    const getJson = vi.fn(async (url: string) => {
      const requested = new URL(url).searchParams.get("ids")!.split("|");
      return {
        entities: Object.fromEntries(
          requested.map((id) =>
            id === "Q2"
              ? ["Q200", { id: "Q200", redirects: { from: "Q2", to: "Q200" } }]
              : id === "Q3"
                ? [id, { id, missing: "" }]
                : [id, { id }],
          ),
        ),
      };
    });
    const result = await fetchEntities([...ids, "Q1"], { getJson: getJson as never, cache });
    expect(getJson).toHaveBeenCalledTimes(2); // 59 à télécharger : 50 + 9
    expect(result.size).toBe(60);
    expect(result.get("Q1")?.labels?.fr?.value).toBe("en cache");
    expect(result.get("Q2")?.id).toBe("Q200");
    expect(result.get("Q3")?.missing).toBe("");
    expect(cache.store.Q60).toEqual({ id: "Q60" });

    getJson.mockClear();
    await fetchEntities(["Q1"], { getJson: getJson as never, cache, refresh: true });
    expect(getJson).toHaveBeenCalledTimes(1);
  });

  it("signale une erreur de l'API", async () => {
    const getJson = vi.fn(async () => ({ error: { info: "maxlag" } }));
    await expect(
      fetchEntities(["Q9"], { getJson: getJson as never, cache: memoryCache() }),
    ).rejects.toThrow("Wikidata : maxlag");
    getJson.mockResolvedValueOnce({} as never);
    await expect(
      fetchEntities(["Q9"], { getJson: getJson as never, cache: memoryCache() }),
    ).rejects.toThrow("réponse vide");
  });
});

describe("labels", () => {
  it("nom multilingue (mul) en repli pour le français et l'anglais, pas pour l'arabe", () => {
    const entity = {
      id: "Q23",
      labels: { mul: { value: "George Washington" }, ar: { value: "جورج واشنطن" } },
    } as WbEntity;
    expect(labels(entity)).toEqual({
      fr: "George Washington",
      en: "George Washington",
      ar: "جورج واشنطن",
    });
    expect(labels({ id: "Q1", labels: { mul: { value: "Hatuey" } } } as WbEntity)).toEqual({
      fr: "Hatuey",
      en: "Hatuey",
    });
  });
});
