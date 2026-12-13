/**
 * Introduction complète des articles Wikipédia (extension TextExtracts, section d'introduction en
 * texte brut) : biographie des personnages célèbres, plus longue que le résumé de l'infobulle.
 * Appels groupés par 20 titres (limite de l'API), cache disque par titre.
 */
import { createHash } from "node:crypto";
import type { Cache } from "../lib/cache";
import type { GetJson } from "../lib/http";
import type { Lang } from "../wikidata/entities";

/** Limite de TextExtracts pour une introduction (`exintro`). */
const BATCH = 20;
/** Paragraphes gardés : l'essentiel de la vie et de l'œuvre, sans le détail de l'article. */
export const INTRO_PARAGRAPHS = 3;
/** Longueur visée : au-delà, les paragraphes suivants sont coupés. */
export const INTRO_CHARS = 1400;

interface QueryResponse {
  query?: {
    normalized?: { from: string; to: string }[];
    redirects?: { from: string; to: string }[];
    pages?: { title: string; missing?: boolean; extract?: string }[];
  };
  error?: { info: string };
}

export function introsUrl(lang: Lang, titles: readonly string[]): string {
  const params = new URLSearchParams({
    action: "query",
    format: "json",
    formatversion: "2",
    maxlag: "5",
    prop: "extracts",
    exintro: "1",
    explaintext: "1",
    exlimit: String(BATCH),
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

/**
 * Paragraphes de l'introduction : vides et prononciations retirés, au plus `INTRO_PARAGRAPHS`,
 * arrêtés dès que `INTRO_CHARS` est atteint (le premier est toujours gardé entier).
 */
export function introParagraphs(extract: string): string[] {
  const paragraphs = extract
    .split(/\n+/)
    .map((p) => p.replace(/\s+/g, " ").trim())
    .filter((p) => p.length > 0);
  const out: string[] = [];
  let length = 0;
  for (const p of paragraphs) {
    if (out.length >= INTRO_PARAGRAPHS || (out.length > 0 && length + p.length > INTRO_CHARS))
      break;
    out.push(p);
    length += p.length;
  }
  return out;
}

const key = (lang: Lang, title: string) =>
  `intro-${lang}-${createHash("sha1").update(title).digest("hex").slice(0, 16)}`;

/** Introduction de chaque article (titre → paragraphes). Articles absents ou vides : ignorés. */
export async function fetchIntros(
  lang: Lang,
  titles: readonly string[],
  { getJson, cache, refresh = false }: { getJson: GetJson; cache: Cache; refresh?: boolean },
): Promise<Map<string, string[]>> {
  const result = new Map<string, string[]>();
  const toFetch: string[] = [];
  for (const title of new Set(titles)) {
    const cached = refresh ? undefined : cache.read<string[] | null>(key(lang, title));
    if (cached === undefined) toFetch.push(title);
    else if (cached) result.set(title, cached);
  }
  for (let i = 0; i < toFetch.length; i += BATCH) {
    const batch = toFetch.slice(i, i + BATCH);
    const response = await getJson<QueryResponse>(introsUrl(lang, batch));
    if (!response.query) throw new Error(`Wikipédia ${lang} : ${response.error?.info ?? "vide"}`);
    const pages = new Map((response.query.pages ?? []).map((p) => [p.title, p]));
    for (const title of batch) {
      const extract = pages.get(resolve(title, response))?.extract;
      const paragraphs = extract ? introParagraphs(extract) : [];
      const value = paragraphs.length > 0 ? paragraphs : null;
      cache.write(key(lang, title), value);
      if (value) result.set(title, value);
    }
  }
  return result;
}
