import { mkdtempSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createCache } from "./cache";
import { parseCsv } from "./csv";
import { createHttp, USER_AGENT } from "./http";

describe("parseCsv", () => {
  it("lit l'en-tête, les champs entre guillemets et ignore les lignes vides", () => {
    const csv = '﻿a,b\r\n1,"deux, trois"\n\n"x ""y""",\n';
    expect(parseCsv(csv)).toEqual([
      { a: "1", b: "deux, trois" },
      { a: 'x "y"', b: "" },
    ]);
  });

  it("lit une dernière ligne sans saut de ligne final", () => {
    expect(parseCsv("a\n1")).toEqual([{ a: "1" }]);
  });

  it("refuse une ligne au mauvais nombre de colonnes", () => {
    expect(() => parseCsv("a,b\n1\n")).toThrow("ligne 2");
  });

  it("renvoie une liste vide pour un fichier vide", () => {
    expect(parseCsv("")).toEqual([]);
  });
});

describe("createCache", () => {
  const dirs: string[] = [];
  afterEach(() => dirs.splice(0).forEach((d) => rmSync(d, { recursive: true, force: true })));

  it("écrit puis relit une valeur, et renvoie undefined pour une clé absente", () => {
    const dir = path.join(mkdtempSync(path.join(os.tmpdir(), "etl-cache-")), "sous-dossier");
    dirs.push(path.dirname(dir));
    const cache = createCache(dir);
    expect(cache.read("Q1")).toBeUndefined();
    cache.write("Q1", { id: "Q1" });
    expect(cache.read("Q1")).toEqual({ id: "Q1" });
  });
});

describe("createHttp", () => {
  afterEach(() => vi.unstubAllGlobals());

  function stubFetch(...responses: Response[]) {
    const fetchMock = vi.fn();
    for (const r of responses) fetchMock.mockResolvedValueOnce(r);
    vi.stubGlobal("fetch", fetchMock);
    return fetchMock;
  }

  it("envoie le User-Agent générique et renvoie le JSON", async () => {
    const fetchMock = stubFetch(Response.json({ ok: 1 }));
    const getJson = createHttp({ delayMs: 0 });
    expect(await getJson("https://exemple.test/a")).toEqual({ ok: 1 });
    expect(fetchMock.mock.calls[0]?.[1]).toMatchObject({ headers: { "User-Agent": USER_AGENT } });
  });

  it("espace les requêtes", async () => {
    stubFetch(Response.json(1), Response.json(2));
    const sleep = vi.fn().mockResolvedValue(undefined);
    const getJson = createHttp({ delayMs: 60_000, sleep });
    await getJson("https://exemple.test/1");
    await getJson("https://exemple.test/2");
    expect(sleep).toHaveBeenCalledTimes(1);
  });

  it("réessaie sur 429 en respectant Retry-After, puis sur 503 avec attente croissante", async () => {
    stubFetch(
      new Response("", { status: 429, headers: { "retry-after": "3" } }),
      new Response("", { status: 503 }),
      Response.json({ ok: true }),
    );
    const sleep = vi.fn().mockResolvedValue(undefined);
    const getJson = createHttp({ delayMs: 0, sleep });
    expect(await getJson("https://exemple.test")).toEqual({ ok: true });
    expect(sleep.mock.calls.map((c) => c[0])).toEqual([3000, 4000]);
  });

  it("attend et réessaie sur une erreur maxlag (réponse 200)", async () => {
    const lag = () =>
      Response.json(
        { error: { code: "maxlag", info: "Waiting for wdqs1012: 5.4 seconds lagged." } },
        { headers: { "retry-after": "2" } },
      );
    stubFetch(lag(), Response.json({ error: { code: "maxlag" } }), Response.json({ ok: true }));
    const sleep = vi.fn().mockResolvedValue(undefined);
    const getJson = createHttp({ delayMs: 0, retries: 0, sleep });
    expect(await getJson("https://exemple.test")).toEqual({ ok: true });
    expect(sleep.mock.calls.map((c) => c[0])).toEqual([2000, 5000]);
  });

  it("abandonne après trop d'erreurs maxlag ; une autre erreur d'API est rendue telle quelle", async () => {
    stubFetch(
      Response.json({ error: { code: "maxlag" } }),
      Response.json({ error: { code: "maxlag" } }),
    );
    const sleep = vi.fn().mockResolvedValue(undefined);
    await expect(
      createHttp({ delayMs: 0, maxlagRetries: 1, sleep })("https://exemple.test"),
    ).rejects.toThrow("maxlag");
    stubFetch(Response.json({ error: { code: "badvalue" } }));
    expect(await createHttp({ delayMs: 0 })("https://exemple.test")).toEqual({
      error: { code: "badvalue" },
    });
  });

  it("double l'attente à chaque 429 sans Retry-After, plafonnée à une minute", async () => {
    stubFetch(
      ...Array.from({ length: 6 }, () => new Response("", { status: 429 })),
      Response.json(1),
    );
    const sleep = vi.fn().mockResolvedValue(undefined);
    expect(await createHttp({ delayMs: 0, sleep })("https://exemple.test")).toBe(1);
    expect(sleep.mock.calls.map((c) => c[0])).toEqual([2000, 4000, 8000, 16000, 32000, 60000]);
  });

  it("échoue sur une erreur définitive ou après les nouvelles tentatives", async () => {
    stubFetch(new Response("", { status: 404 }));
    await expect(createHttp({ delayMs: 0 })("https://exemple.test/x")).rejects.toThrow("HTTP 404");
    stubFetch(new Response("", { status: 500 }), new Response("", { status: 500 }));
    const sleep = vi.fn().mockResolvedValue(undefined);
    await expect(
      createHttp({ delayMs: 0, retries: 1, sleep })("https://exemple.test"),
    ).rejects.toThrow("HTTP 500");
  });
});
