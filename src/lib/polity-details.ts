/**
 * Infobulle d'une dynastie (étape 3.3) : dates hégiriennes, souverain de l'année et motifs de
 * hachures des territoires sous suzeraineté.
 */
import { hijriYears } from "./calendar";

/** Détails d'une dynastie dans une langue (`details.<langue>.json`). */
export interface PolityDetail {
  summary?: string;
  /** Langue du résumé quand ce n'est pas celle de la page. */
  lang?: "fr" | "en" | "ar";
  url?: string;
  /** Souverains : [nom, début, fin, nom arabe (pages fr et en, s'il diffère)]. */
  rulers: [string, number, number, string?][];
  /** Capitales (trois au plus, par ordre chronologique). */
  capitals?: string[];
}

/**
 * Bornes hégiriennes d'une période grégorienne : première année hégirienne du début, dernière de
 * la fin (une année grégorienne en couvre deux). `null` si la période commence avant l'Hégire.
 */
export function hijriRange(
  start: number,
  end: number | null,
): { start: number; end: number | null } | null {
  const first = hijriYears(start);
  if (!first) return null;
  return { start: first[0], end: end === null ? null : (hijriYears(end)?.[1] ?? null) };
}

/** Souverains en règne une année donnée (au plus `max`, le plus récent d'abord). */
export function rulersAt(
  rulers: PolityDetail["rulers"],
  year: number,
  max = 2,
): PolityDetail["rulers"] {
  return rulers
    .filter(([, from, to]) => from <= year && year <= to)
    .sort((a, b) => b[1] - a[1])
    .slice(0, max);
}

/**
 * Motif de hachures diagonales (RVBA) pour `fill-pattern` : un trait clair tous les `spacing`
 * pixels, sur un carré de `size` pixels qui se répète sans couture.
 */
export function hatchPattern(spacing: number, size = 12, alpha = 150, reverse = false) {
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++)
      if ((reverse ? x - y + size : x + y) % spacing === 0)
        data.set([255, 255, 255, alpha], (y * size + x) * 4);
  return { width: size, height: size, data };
}
