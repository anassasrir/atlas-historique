/**
 * Rubrique « Culture » d'un pays (ticket 94) : films, livres et musiques marquants, publiés dans
 * `public/atlas/<atlas>/works.<langue>.json`.
 */

export const WORK_KINDS = ["film", "livre", "musique"] as const;
export type WorkKind = (typeof WORK_KINDS)[number];

/** Grands prix retenus comme critère, du plus parlant au moins connu (un seul est affiché). */
export const WORK_PRIZES = [
  "palme-dor",
  "lion-dor",
  "ours-dor",
  "oscar-film",
  "oscar-international",
  "grand-prix-cannes",
  "leopard-dor",
  "film-europeen",
  "cesar",
  "louis-delluc",
  "goncourt",
  "pulitzer",
  "booker-international",
  "strega",
  "nin",
  "dublin",
  "grammy-album",
  "cent-livres",
] as const;
export type WorkPrize = (typeof WORK_PRIZES)[number];

/** Nombre de Wikipédias à partir duquel il dit quelque chose de la notoriété d'une œuvre. */
export const LANGUAGES_SHOWN = 10;

export interface Work {
  id: string;
  kind: WorkKind;
  name: string;
  year?: number;
  /** Auteurs (réalisateur, écrivain, compositeur) : nom, et adresse de la fiche dans l'atlas. */
  authors: { name: string; figure?: string }[];
  prize?: WorkPrize;
  /** Inscrit au patrimoine culturel immatériel de l'UNESCO. */
  unesco?: true;
  /** Nombre d'éditions de Wikipédia qui ont un article. */
  languages: number;
  url?: string;
  /** Image libre de Commons : [vignette, auteur, licence, page Commons]. */
  image?: [src: string, author: string, license: string, page: string];
}

/** Pourquoi l'œuvre est là : son prix, l'UNESCO, sinon sa présence sur Wikipédia. */
export function criterionOf(
  work: Pick<Work, "prize" | "unesco" | "languages">,
): { key: "prize"; prize: WorkPrize } | { key: "unesco" } | { key: "languages" } | null {
  if (work.prize) return { key: "prize", prize: work.prize };
  if (work.unesco) return { key: "unesco" };
  return work.languages >= LANGUAGES_SHOWN ? { key: "languages" } : null;
}

/** Œuvres groupées par type, dans l'ordre des types ; les types sans œuvre sont omis. */
export function worksByKind(works: readonly Work[]): [WorkKind, Work[]][] {
  return WORK_KINDS.map((kind): [WorkKind, Work[]] => [
    kind,
    works.filter((w) => w.kind === kind),
  ]).filter(([, list]) => list.length > 0);
}
