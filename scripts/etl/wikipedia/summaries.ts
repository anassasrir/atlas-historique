/**
 * Résumés Wikipédia : introduction de l'article en texte brut (extension TextExtracts) et
 * identifiant de la révision lue, pour l'attribution CC BY-SA. Appels groupés par 20 titres
 * (limite de TextExtracts), cache disque par titre : relancer ne refait aucun appel.
 */
import { createHash } from "node:crypto";
import type { Cache } from "../lib/cache";
import type { GetJson } from "../lib/http";
import type { Lang } from "../wikidata/entities";

const BATCH = 20;

export interface Summary {
  /** Titre de l'article lu (après redirection). */
  title: string;
  url: string;
  revisionId: number;
  extract: string;
}

interface QueryResponse {
  query?: {
    normalized?: { from: string; to: string }[];
    redirects?: { from: string; to: string }[];
    pages?: {
      title: string;
      missing?: boolean;
      invalid?: boolean;
      extract?: string;
      revisions?: { revid: number }[];
    }[];
  };
  error?: { info: string };
}

export function articleUrl(lang: Lang, title: string): string {
  return `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(title.replaceAll(" ", "_"))}`;
}

export function summariesUrl(lang: Lang, titles: readonly string[]): string {
  const params = new URLSearchParams({
    action: "query",
    format: "json",
    formatversion: "2",
    maxlag: "5",
    prop: "extracts|revisions",
    exintro: "1",
    explaintext: "1",
    exlimit: String(BATCH),
    rvprop: "ids",
    redirects: "1",
    titles: titles.join("|"),
  });
  return `https://${lang}.wikipedia.org/w/api.php?${params}`;
}

/** Suit les titres normalisés puis redirigés jusqu'au titre de la page renvoyée. */
function resolve(title: string, response: QueryResponse): string {
  let current = title;
  for (const step of [response.query?.normalized, response.query?.redirects])
    current = step?.find((s) => s.from === current)?.to ?? current;
  return current;
}

const key = (lang: Lang, title: string) =>
  `${lang}-${createHash("sha1").update(title).digest("hex").slice(0, 16)}`;

/**
 * Résumés des articles demandés dans une langue. Un article absent ou à l'introduction vide est
 * mis en cache comme `null` et omis du résultat.
 */
export async function fetchSummaries(
  lang: Lang,
  titles: readonly string[],
  { getJson, cache, refresh = false }: { getJson: GetJson; cache: Cache; refresh?: boolean },
): Promise<Map<string, Summary>> {
  const result = new Map<string, Summary>();
  const toFetch: string[] = [];
  for (const title of new Set(titles)) {
    const cached = refresh ? undefined : cache.read<Summary | null>(key(lang, title));
    if (cached === undefined) toFetch.push(title);
    else if (cached) result.set(title, cached);
  }
  for (let i = 0; i < toFetch.length; i += BATCH) {
    const batch = toFetch.slice(i, i + BATCH);
    const response = await getJson<QueryResponse>(summariesUrl(lang, batch));
    if (!response.query) throw new Error(`Wikipédia ${lang} : ${response.error?.info ?? "vide"}`);
    const pages = new Map((response.query.pages ?? []).map((p) => [p.title, p]));
    for (const title of batch) {
      const page = pages.get(resolve(title, response));
      const extract = page?.extract?.trim();
      const revisionId = page?.revisions?.[0]?.revid;
      const summary =
        page && !page.missing && extract && revisionId
          ? { title: page.title, url: articleUrl(lang, page.title), revisionId, extract }
          : null;
      cache.write(key(lang, title), summary);
      if (summary) result.set(title, summary);
    }
  }
  return result;
}
