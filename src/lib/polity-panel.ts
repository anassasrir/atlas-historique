/**
 * Panneau latéral d'une dynastie (étape 3.6b), ouvert au clic sur la carte : introduction
 * Wikipédia, frise des souverains, capitales et batailles. Les données sont dans un fichier par
 * langue (`panel.<langue>.json`), chargé au premier clic.
 */
import { isLiving } from "./life";
import { FAMOUS_DOMAINS, type FamousDomain } from "./map-layers";

/** Capitale : [nom, début, fin] (années inconnues : `null`). */
export type Capital = [string, number | null, number | null];
/**
 * Bataille ou siège : [nom, année, longitude, latitude, belligérants ou lieu] (inconnus : `null`).
 */
export type Battle = [string, number, number | null, number | null, string | null];

/**
 * Personnage lié à la dynastie : [nom, naissance, mort, rôles, longitude, latitude, slug et domaine
 * du personnage célèbre] (inconnus : `null` ; slug et domaine seulement s'il est célèbre).
 */
export type PanelFigure = [
  string,
  number | null,
  number | null,
  string | null,
  number | null,
  number | null,
  famous?: string,
  domain?: FamousDomain,
];

/** Illustration de la dynastie (Commons) : vignette, auteur, licence et page de description. */
export interface PanelImage {
  src: string;
  author: string;
  license: string;
  page: string;
}

export interface PolityPanelData {
  /** Premier paragraphe de Wikipédia (CC BY-SA), quelques phrases. */
  intro?: string;
  capitals: Capital[];
  /** Batailles les plus connues, par ordre chronologique. */
  battles: Battle[];
  /** Nombre total de batailles connues (les autres ne sont pas listées). */
  battleCount: number;
  /** Personnages les plus connus liés à la dynastie, du plus au moins connu. */
  figures?: PanelFigure[];
  /** Nombre total de personnages liés. */
  figureCount?: number;
  image?: PanelImage;
  /** Le pays a une rubrique « Culture » (films, livres, musiques) sur sa page. */
  culture?: true;
}

/** Position (%) d'une année sur la frise, bornée à la frise. */
export const yearPosition = (year: number, start: number, end: number) =>
  Math.min(100, Math.max(0, ((year - start + 0.5) / Math.max(1, end - start + 1)) * 100));

/** Capitale(s) en place une année donnée ; sans dates, une capitale compte toujours. */
export const capitalsAt = (capitals: readonly Capital[], year: number) =>
  capitals.filter(([, from, to]) => (from ?? -Infinity) <= year && year <= (to ?? Infinity));

/**
 * Les `count` batailles les plus proches de l'année choisie, remises dans l'ordre chronologique :
 * la fiche suit le curseur (maquette 02 : deux ou trois batailles seulement).
 */
export function battlesNear(battles: Battle[], year: number, count: number): Battle[] {
  return [...battles]
    .sort((a, b) => Math.abs(a[1] - year) - Math.abs(b[1] - year) || a[1] - b[1])
    .slice(0, count)
    .sort((a, b) => a[1] - b[1]);
}

/** Écart (années) entre une année et la vie d'un personnage ; 0 s'il est vivant. */
export function lifeDistance([, born, died]: PanelFigure, year: number): number {
  if (isLiving([born, died])) return Math.max(0, born! - year);
  const from = born ?? died ?? year;
  const to = died ?? born ?? year;
  return year < from ? from - year : year > to ? year - to : 0;
}

/**
 * Les `count` personnages les plus proches de l'année (vivants d'abord), remis dans l'ordre
 * chronologique. À écart égal, les domaines alternent (un écrivain, un sportif, une musicienne…),
 * les plus connus d'abord (ordre du fichier).
 */
export function figuresNear(figures: readonly PanelFigure[], year: number, count: number) {
  const seen = new Map<string, number>();
  return figures
    .map((f, rank) => {
      const d = lifeDistance(f, year);
      const key = `${d}|${f[7] ?? ""}`;
      const turn = seen.get(key) ?? 0;
      seen.set(key, turn + 1);
      return { f, rank, d, turn };
    })
    .sort((a, b) => a.d - b.d || a.turn - b.turn || a.rank - b.rank)
    .slice(0, count)
    .map(({ f }) => f)
    .sort((a, b) => (a[1] ?? a[2] ?? 0) - (b[1] ?? b[2] ?? 0));
}

/**
 * Personnages groupés par domaine, dans l'ordre de `FAMOUS_DOMAINS`, par date de naissance ; ceux
 * sans domaine à la fin (`null`). Domaines vides omis.
 */
export function figuresByDomain(
  figures: readonly PanelFigure[],
): [FamousDomain | null, PanelFigure[]][] {
  return [...FAMOUS_DOMAINS, null].flatMap((domain) => {
    const list = figures
      .filter((f) => (f[7] ?? null) === domain)
      .sort((a, b) => (a[1] ?? a[2] ?? 0) - (b[1] ?? b[2] ?? 0));
    return list.length > 0 ? [[domain, list] as [FamousDomain | null, PanelFigure[]]] : [];
  });
}
