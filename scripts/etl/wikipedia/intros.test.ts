import { describe, expect, it, vi } from "vitest";
import type { Cache } from "../lib/cache";
import { fetchIntros, INTRO_CHARS, introParagraphs, introsUrl } from "./intros";

const memoryCache = (): Cache => {
  const store: Record<string, unknown> = {};
  return {
    read: <T>(k: string) => store[k] as T | undefined,
    write: (k, v) => void (store[k] = v),
  };
};

describe("introductions Wikipédia", () => {
  it("demande l'introduction en texte brut, 20 titres au plus", () => {
    const url = introsUrl("fr", ["A", "B"]);
    expect(url).toContain("exintro=1");
    expect(url).toContain("explaintext=1");
    expect(url).toContain("exlimit=20");
  });

  it("garde trois paragraphes au plus, sans dépasser la longueur visée", () => {
    expect(introParagraphs("Un.\n\n\nDeux  mots.\nTrois.\nQuatre.")).toEqual([
      "Un.",
      "Deux mots.",
      "Trois.",
    ]);
    const long = "x".repeat(INTRO_CHARS);
    // Le premier paragraphe est gardé entier, même long ; le suivant ne tient plus.
    expect(introParagraphs(`${long}\nSuite.`)).toEqual([long]);
    expect(introParagraphs(" \n ")).toEqual([]);
  });

  it("suit normalisations et redirections, met en cache, ignore les articles vides", async () => {
    const cache = memoryCache();
    const getJson = vi.fn().mockResolvedValue({
      query: {
        normalized: [{ from: "ibn khaldoun", to: "Ibn khaldoun" }],
        redirects: [{ from: "Ibn khaldoun", to: "Ibn Khaldoun" }],
        pages: [
          { title: "Ibn Khaldoun", extract: "Historien.\nSociologue." },
          { title: "Vide", extract: "" },
          { title: "Absent", missing: true },
        ],
      },
    });
    const titles = ["ibn khaldoun", "Vide", "Absent"];
    const result = await fetchIntros("fr", titles, { getJson: getJson as never, cache });
    expect([...result]).toEqual([["ibn khaldoun", ["Historien.", "Sociologue."]]]);
    await fetchIntros("fr", titles, { getJson: getJson as never, cache });
    expect(getJson).toHaveBeenCalledTimes(1);
    await expect(
      fetchIntros("en", ["X"], {
        getJson: vi.fn().mockResolvedValue({ error: { info: "maxlag" } }) as never,
        cache: memoryCache(),
      }),
    ).rejects.toThrow(/maxlag/);
    await expect(
      fetchIntros("en", ["X"], {
        getJson: vi.fn().mockResolvedValue({}) as never,
        cache: memoryCache(),
      }),
    ).rejects.toThrow(/vide/);
  });
});
