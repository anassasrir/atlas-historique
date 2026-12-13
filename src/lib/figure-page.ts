/**
 * Page complète d'un personnage (étape 4b) : calculs faits au build à partir de
 * `layers.<langue>.json` et `famous.<langue>.json`, comme les pages de dynastie (décision 0007).
 */
import { century } from "./calendar";
import type { FigureRecord } from "./map-layers";

/** Année de référence d'un personnage : milieu de sa vie affichée. */
export const midYear = (f: Pick<FigureRecord, "from" | "to">) => Math.round((f.from + f.to) / 2);

/** Adresse « Situer sur la carte » : milieu de sa vie, centré sur son lieu principal. */
export const figureQuery = (f: Pick<FigureRecord, "from" | "to" | "at">) =>
  `annee=${midYear(f)}&z=6&c=${f.at[0]},${f.at[1]}`;

/** Années communes de deux vies affichées. */
export const lifeOverlap = (
  a: Pick<FigureRecord, "from" | "to">,
  b: Pick<FigureRecord, "from" | "to">,
) => Math.max(0, Math.min(a.to, b.to) - Math.max(a.from, b.from) + 1);

/**
 * Personnages contemporains : vivants en même temps (au moins `min` années communes), les plus
 * connus d'abord (éditions de Wikipédia), à notoriété égale par nom.
 */
export function contemporaryFigures(
  figures: readonly FigureRecord[],
  id: string,
  max = 8,
  min = 10,
): FigureRecord[] {
  const self = figures.find((f) => f.id === id);
  if (!self) return [];
  return figures
    .filter((f) => f.id !== id && lifeOverlap(self, f) >= min)
    .sort((a, b) => b.r - a.r || a.n.localeCompare(b.n))
    .slice(0, max);
}

/** Personnages groupés par siècle de naissance (affichée), dans l'ordre, puis par nom. */
export function figuresByCentury(figures: readonly FigureRecord[]): [number, FigureRecord[]][] {
  const groups = new Map<number, FigureRecord[]>();
  const sorted = [...figures].sort((a, b) => a.from - b.from || a.n.localeCompare(b.n));
  for (const f of sorted) {
    const c = century(f.from);
    groups.set(c, [...(groups.get(c) ?? []), f]);
  }
  return [...groups.entries()];
}

/**
 * Identifiant du personnage d'une ligne de fiche de dynastie ([nom, naissance, …]) : même nom et
 * même naissance (ou même nom seul quand il est unique). `null` s'il est introuvable.
 */
export function figureIdOf(
  figures: readonly FigureRecord[],
  name: string,
  born: number | null,
): string | null {
  const same = figures.filter((f) => f.n === name);
  if (same.length === 1) return same[0]!.id;
  return same.find((f) => f.life[0] === born)?.id ?? null;
}
