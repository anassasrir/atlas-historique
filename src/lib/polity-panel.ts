/**
 * Panneau latéral d'une dynastie (étape 3.6b), ouvert au clic sur la carte : introduction
 * Wikipédia, frise des souverains, capitales et batailles. Les données sont dans un fichier par
 * langue (`panel.<langue>.json`), chargé au premier clic.
 */

/** Capitale : [nom, début, fin] (années inconnues : `null`). */
export type Capital = [string, number | null, number | null];
/** Bataille ou siège : [nom, année, longitude, latitude] (position inconnue : `null`). */
export type Battle = [string, number, number | null, number | null];

export interface PolityPanelData {
  /** Premier paragraphe de Wikipédia (CC BY-SA), quelques phrases. */
  intro?: string;
  capitals: Capital[];
  /** Batailles les plus connues, par ordre chronologique. */
  battles: Battle[];
  /** Nombre total de batailles connues (les autres ne sont pas listées). */
  battleCount: number;
}

/** Règne placé sur la frise de la dynastie : position et largeur en pourcentage. */
export interface ReignSegment {
  name: string;
  from: number;
  to: number;
  start: number;
  width: number;
}

/**
 * Règnes placés sur la frise de la dynastie, de `start` à `end`. Un règne qui déborde de la
 * dynastie est rogné ; un règne d'un an garde une largeur visible.
 */
export function reignSegments(
  rulers: readonly [string, number, number][],
  start: number,
  last: number,
): ReignSegment[] {
  // Fin antérieure au début (données contradictoires) : frise d'un an.
  const end = Math.max(start, last);
  const span = end - start + 1;
  return rulers
    .filter(([, from, to]) => to >= start && from <= end)
    .map(([name, from, to]) => {
      const a = Math.max(from, start);
      const b = Math.min(to, end);
      return {
        name,
        from,
        to,
        start: ((a - start) / span) * 100,
        width: Math.max(0.8, ((b - a + 1) / span) * 100),
      };
    });
}

/** Position (%) d'une année sur la frise, bornée à la frise. */
export const yearPosition = (year: number, start: number, end: number) =>
  Math.min(100, Math.max(0, ((year - start + 0.5) / Math.max(1, end - start + 1)) * 100));

/** Capitale(s) en place une année donnée ; sans dates, une capitale compte toujours. */
export const capitalsAt = (capitals: readonly Capital[], year: number) =>
  capitals.filter(([, from, to]) => (from ?? -Infinity) <= year && year <= (to ?? Infinity));
