/**
 * Panneau latéral d'une dynastie (étape 3.6b), ouvert au clic sur la carte : introduction
 * Wikipédia, frise des souverains, capitales et batailles. Les données sont dans un fichier par
 * langue (`panel.<langue>.json`), chargé au premier clic.
 */

/** Capitale : [nom, début, fin] (années inconnues : `null`). */
export type Capital = [string, number | null, number | null];
/**
 * Bataille ou siège : [nom, année, longitude, latitude, belligérants ou lieu] (inconnus : `null`).
 */
export type Battle = [string, number, number | null, number | null, string | null];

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
  image?: PanelImage;
}

/** Position (%) d'une année sur la frise, bornée à la frise. */
export const yearPosition = (year: number, start: number, end: number) =>
  Math.min(100, Math.max(0, ((year - start + 0.5) / Math.max(1, end - start + 1)) * 100));

/** Capitale(s) en place une année donnée ; sans dates, une capitale compte toujours. */
export const capitalsAt = (capitals: readonly Capital[], year: number) =>
  capitals.filter(([, from, to]) => (from ?? -Infinity) <= year && year <= (to ?? Infinity));
