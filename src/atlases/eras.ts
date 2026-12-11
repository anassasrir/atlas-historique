/**
 * Grandes ères de la frise, par atlas. Découpage éditorial, inspiré de la périodisation de
 * Hodgson (*The Venture of Islam*) et des césures politiques usuelles (Bosworth) : les dates
 * de bascule sont des repères, pas des frontières nettes (voir docs/a-verifier/etape-3.md).
 * Les libellés sont dans messages/*.json (`eras.<atlas>.<id>`).
 */
export interface Era {
  id: string;
  /** Première année de l'ère. */
  from: number;
  /** Dernière année ; `null` = jusqu'à aujourd'hui. */
  to: number | null;
}

export const ERAS: Record<string, readonly Era[]> = {
  musulman: [
    { id: "origins", from: 610, to: 660 },
    { id: "umayyads", from: 661, to: 749 },
    { id: "abbasids", from: 750, to: 944 },
    { id: "sultanates", from: 945, to: 1257 },
    { id: "postMongol", from: 1258, to: 1499 },
    { id: "empires", from: 1500, to: 1799 },
    { id: "colonial", from: 1800, to: 1923 },
    { id: "contemporary", from: 1924, to: null },
  ],
};

/** Ère contenant l'année, ou `undefined`. */
export function eraAt(eras: readonly Era[], year: number): Era | undefined {
  return eras.find((era) => era.from <= year && (era.to === null || year <= era.to));
}

/** Position d'une année sur la barre, de 0 à 1. */
export function fraction(year: number, min: number, max: number): number {
  if (max <= min) return 0;
  return Math.min(1, Math.max(0, (year - min) / (max - min)));
}

/** Bandes des ères sur la barre : début et largeur en fraction, bornées à `[min, max]`. */
export function eraBands(eras: readonly Era[], min: number, max: number) {
  return eras
    .filter((era) => (era.to ?? max) >= min && era.from <= max)
    .map((era) => {
      const start = fraction(Math.max(era.from, min), min, max);
      const end = fraction(Math.min((era.to ?? max) + 1, max), min, max);
      return { era, start, width: end - start };
    });
}

/** Lecture automatique : année suivante, ou `null` arrivé au bout. */
export function nextYear(year: number, max: number): number | null {
  return year >= max ? null : year + 1;
}

/** Vitesses de lecture proposées, en années par seconde. */
export const SPEEDS = [5, 10, 25] as const;
