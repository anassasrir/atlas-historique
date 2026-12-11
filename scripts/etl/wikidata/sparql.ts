/**
 * Requêtes SPARQL de découverte (query.wikidata.org) : elles ne servent qu'à trouver des
 * identifiants ; le détail de chaque entité vient ensuite de `wbgetentities` (dates telles que
 * saisies). Réponses mises en cache par empreinte de la requête.
 */
import { createHash } from "node:crypto";
import type { Cache } from "../lib/cache";
import type { GetJson } from "../lib/http";

const ENDPOINT = "https://query.wikidata.org/sparql";

export interface SparqlResponse {
  results: { bindings: Record<string, { type: string; value: string }>[] };
}

export function sparqlUrl(query: string): string {
  return `${ENDPOINT}?format=json&query=${encodeURIComponent(query)}`;
}

/** Identifiant Wikidata d'une URI d'entité (« http://www.wikidata.org/entity/Q75613 » → « Q75613 »). */
export function qid(uri: string): string {
  return uri.slice(uri.lastIndexOf("/") + 1);
}

export async function runSparql(
  query: string,
  { getJson, cache, refresh = false }: { getJson: GetJson; cache: Cache; refresh?: boolean },
): Promise<SparqlResponse["results"]["bindings"]> {
  const key = `sparql-${createHash("sha1").update(query).digest("hex").slice(0, 16)}`;
  const cached = refresh ? undefined : cache.read<SparqlResponse>(key);
  const response = cached ?? (await getJson<SparqlResponse>(sparqlUrl(query)));
  if (!cached) cache.write(key, response);
  return response.results.bindings;
}

/** Bloc `VALUES` d'une liste d'identifiants. */
export function values(variable: string, ids: readonly string[]): string {
  return `VALUES ?${variable} { ${ids.map((id) => `wd:${id}`).join(" ")} }`;
}
