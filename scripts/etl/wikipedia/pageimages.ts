/**
 * Image de tête des articles Wikipédia (extension PageImages, images libres seulement) : nom du
 * fichier Commons. Appels groupés par 50 titres, cache disque par titre.
 */
import { createHash } from "node:crypto";
import type { Cache } from "../lib/cache";
import type { GetJson } from "../lib/http";
import type { Lang } from "../wikidata/entities";

const BATCH = 50;

interface QueryResponse {
  query?: {
    normalized?: { from: string; to: string }[];
    redirects?: { from: string; to: string }[];
    pages?: { title: string; missing?: boolean; pageimage?: string }[];
  };
  error?: { info: string };
}

export function pageImagesUrl(lang: Lang, titles: readonly string[]): string {
  const params = new URLSearchParams({
    action: "query",
    format: "json",
    formatversion: "2",
    maxlag: "5",
    prop: "pageimages",
    piprop: "name",
    pilicense: "free",
    pilimit: String(BATCH),
    redirects: "1",
    titles: titles.join("|"),
  });
  return `https://${lang}.wikipedia.org/w/api.php?${params}`;
}

function resolve(title: string, response: QueryResponse): string {
  let current = title;
  for (const step of [response.query?.normalized, response.query?.redirects])
    current = step?.find((s) => s.from === current)?.to ?? current;
  return current;
}

const key = (lang: Lang, title: string) =>
  `pageimage-${lang}-${createHash("sha1").update(title).digest("hex").slice(0, 16)}`;

/** Fichier de l'image de tête de chaque article (titre → fichier, sans le préfixe `File:`). */
export async function fetchPageImages(
  lang: Lang,
  titles: readonly string[],
  { getJson, cache, refresh = false }: { getJson: GetJson; cache: Cache; refresh?: boolean },
): Promise<Map<string, string>> {
  const result = new Map<string, string>();
  const toFetch: string[] = [];
  for (const title of new Set(titles)) {
    const cached = refresh ? undefined : cache.read<string | null>(key(lang, title));
    if (cached === undefined) toFetch.push(title);
    else if (cached) result.set(title, cached);
  }
  for (let i = 0; i < toFetch.length; i += BATCH) {
    const batch = toFetch.slice(i, i + BATCH);
    const response = await getJson<QueryResponse>(pageImagesUrl(lang, batch));
    if (!response.query) throw new Error(`Wikipédia ${lang} : ${response.error?.info ?? "vide"}`);
    const pages = new Map((response.query.pages ?? []).map((p) => [p.title, p]));
    for (const title of batch) {
      const file = pages.get(resolve(title, response))?.pageimage?.replaceAll("_", " ") ?? null;
      cache.write(key(lang, title), file);
      if (file) result.set(title, file);
    }
  }
  return result;
}
