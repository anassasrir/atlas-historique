import { FAMOUS_DOMAINS, type FamousDomain, type FigureRecord } from "./map-layers";

/** Personnage célèbre : enregistrement du calque avec son domaine. */
export type FamousFigure = FigureRecord & { f: FamousDomain };

export const isFamous = (f: FigureRecord): f is FamousFigure => f.f !== undefined;

/** Vivant l'année donnée (dates d'affichage du calque, une date manquante étant estimée). */
export const aliveIn = (f: FigureRecord, year: number) => f.from <= year && year <= f.to;

/**
 * Année où situer un personnage : l'année choisie s'il vit alors, sinon le milieu de sa vie
 * (dates d'affichage), pour le montrer à son âge d'activité.
 */
export const yearFor = (f: FigureRecord, year: number) =>
  aliveIn(f, year) ? year : Math.round((f.from + f.to) / 2);

/**
 * Personnages célèbres groupés par domaine (ordre de `FAMOUS_DOMAINS`), par date de naissance dans
 * chaque domaine ; seulement les vivants de l'année si `aliveYear` est donné. Domaines vides omis.
 */
export function famousByDomain(
  figures: readonly FigureRecord[],
  aliveYear?: number,
): [FamousDomain, FamousFigure[]][] {
  const byDomain = new Map<FamousDomain, FamousFigure[]>();
  for (const f of figures) {
    if (!isFamous(f) || (aliveYear !== undefined && !aliveIn(f, aliveYear))) continue;
    byDomain.set(f.f, [...(byDomain.get(f.f) ?? []), f]);
  }
  return FAMOUS_DOMAINS.flatMap((d) => {
    const list = byDomain.get(d);
    return list
      ? [
          [d, list.sort((a, b) => a.from - b.from || a.n.localeCompare(b.n))] as [
            FamousDomain,
            FamousFigure[],
          ],
        ]
      : [];
  });
}
