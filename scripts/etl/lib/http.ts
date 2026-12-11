/**
 * Appels HTTP du pipeline : User-Agent générique, une requête à la fois avec une pause entre deux,
 * nouvelles tentatives sur 429 et 5xx (en respectant `Retry-After`, sinon attente doublée à
 * chaque fois, plafonnée à une minute). Les adresses des serveurs de CI, partagées, sont
 * souvent limitées par Wikimedia : six tentatives couvrent environ deux minutes.
 *
 * Les API MediaWiki répondent aussi 200 avec `{"error": {"code": "maxlag"}}` quand les serveurs
 * de réplication sont en retard (paramètre `maxlag`) : on attend puis on réessaie, plus longtemps,
 * car ces retards durent parfois plusieurs minutes.
 */
export const USER_AGENT = "historical-atlas-etl/0.2 (open data pipeline)";

export interface HttpOptions {
  /** Pause minimale entre deux requêtes, en millisecondes. */
  delayMs?: number;
  retries?: number;
  /** Nouvelles tentatives sur une erreur `maxlag` (5 s d'attente par défaut entre deux). */
  maxlagRetries?: number;
  sleep?: (ms: number) => Promise<void>;
}

/** Attente maximale entre deux tentatives sans `Retry-After`. */
const MAX_BACKOFF_MS = 60_000;

const defaultSleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export function createHttp({
  delayMs = 1000,
  retries = 6,
  maxlagRetries = 60,
  sleep = defaultSleep,
}: HttpOptions = {}) {
  let last = 0;
  return async function getJson<T>(url: string): Promise<T> {
    let lagged = 0;
    for (let attempt = 0; ; attempt++) {
      const wait = last + delayMs - Date.now();
      if (wait > 0) await sleep(wait);
      last = Date.now();
      const response = await fetch(url, {
        headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
      });
      const retryAfter = Number(response.headers.get("retry-after"));
      const after = Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : 0;
      if (response.ok) {
        const body = (await response.json()) as T & { error?: { code?: string } };
        if (body?.error?.code !== "maxlag") return body;
        if (++lagged > maxlagRetries)
          throw new Error(`maxlag : serveurs en retard après ${maxlagRetries} tentatives`);
        attempt--;
        await sleep(after || 5000);
        continue;
      }
      const retryable = response.status === 429 || response.status >= 500;
      if (!retryable || attempt >= retries)
        throw new Error(`HTTP ${response.status} pour ${url.slice(0, 120)}`);
      await sleep(after || Math.min(2 ** attempt * 2000, MAX_BACKOFF_MS));
    }
  };
}

export type GetJson = ReturnType<typeof createHttp>;
