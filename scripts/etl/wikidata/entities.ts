/**
 * Entités Wikidata par l'API `wbgetentities` (50 identifiants par appel) : libellés, alias,
 * déclarations et liens Wikipédia FR/EN/AR. On préfère cette API à SPARQL pour le détail, car elle
 * rend les dates telles que saisies (calendrier, précision, rang), sans conversion grégorienne.
 */
import type { Cache } from "../lib/cache";
import type { GetJson } from "../lib/http";

export const LANGS = ["fr", "en", "ar"] as const;
export type Lang = (typeof LANGS)[number];

export interface WbTime {
  time: string;
  precision: number;
  calendarmodel?: string;
}

export interface WbSnak {
  snaktype: "value" | "somevalue" | "novalue";
  property: string;
  datavalue?: { type: string; value: unknown };
}

export interface WbClaim {
  rank: "preferred" | "normal" | "deprecated";
  mainsnak: WbSnak;
  qualifiers?: Record<string, WbSnak[]>;
}

export interface WbEntity {
  id: string;
  missing?: string;
  labels?: Partial<Record<Lang | "mul", { value: string }>>;
  aliases?: Partial<Record<Lang, { value: string }[]>>;
  claims?: Record<string, WbClaim[]>;
  sitelinks?: Partial<Record<`${Lang}wiki`, { title: string }>>;
}

const API = "https://www.wikidata.org/w/api.php";
const BATCH = 50;

export function entitiesUrl(ids: readonly string[]): string {
  const params = new URLSearchParams({
    action: "wbgetentities",
    format: "json",
    maxlag: "5",
    ids: ids.join("|"),
    props: "labels|aliases|claims|sitelinks",
    // `mul` : nom valable dans toutes les langues (« George Washington »), voir `labels`.
    languages: [...LANGS, "mul"].join("|"),
    sitefilter: LANGS.map((l) => `${l}wiki`).join("|"),
  });
  return `${API}?${params}`;
}

/**
 * Renvoie les entités demandées, depuis le cache disque si possible. Une entité redirigée est
 * rendue sous l'identifiant demandé ; une entité supprimée est signalée par `missing`.
 */
export async function fetchEntities(
  ids: readonly string[],
  { getJson, cache, refresh = false }: { getJson: GetJson; cache: Cache; refresh?: boolean },
): Promise<Map<string, WbEntity>> {
  const result = new Map<string, WbEntity>();
  const toFetch: string[] = [];
  for (const id of new Set(ids)) {
    const cached = refresh ? undefined : cache.read<WbEntity>(id);
    if (cached) result.set(id, cached);
    else toFetch.push(id);
  }
  for (let i = 0; i < toFetch.length; i += BATCH) {
    const batch = toFetch.slice(i, i + BATCH);
    const response = await getJson<{
      entities?: Record<string, WbEntity & { redirects?: { from: string; to: string } }>;
      error?: { info: string };
    }>(entitiesUrl(batch));
    if (!response.entities) throw new Error(`Wikidata : ${response.error?.info ?? "réponse vide"}`);
    for (const entity of Object.values(response.entities)) {
      const requested = entity.redirects?.from ?? entity.id;
      cache.write(requested, entity);
      result.set(requested, entity);
    }
  }
  return result;
}
