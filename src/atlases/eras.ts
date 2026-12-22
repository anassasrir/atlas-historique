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
  // Périodisation usuelle de l'histoire européenne (Le Goff, Braudel) : césures de 476, 751,
  // 987, 1300, 1492, 1648, 1789, 1914 et 1991, repères plutôt que frontières (AV-E-1-003).
  europeen: [
    { id: "lateAntiquity", from: 476, to: 750 },
    { id: "carolingian", from: 751, to: 986 },
    { id: "central", from: 987, to: 1299 },
    { id: "late", from: 1300, to: 1491 },
    { id: "renaissance", from: 1492, to: 1647 },
    { id: "absolutism", from: 1648, to: 1788 },
    { id: "revolutions", from: 1789, to: 1913 },
    { id: "wars", from: 1914, to: 1990 },
    { id: "contemporary", from: 1991, to: null },
  ],
  // Césures usuelles de l'histoire de l'Afrique (Coquery-Vidrovitch, Iliffe) : fin de la XXVe
  // dynastie koushite (664 av. J.-C.), Égypte romaine (30 av. J.-C.), conquête arabe de l'Égypte
  // (640), Soundiata (1235), Tondibi (1591), conférence de Berlin (1885), indépendance de la Libye
  // (1951), fin de l'apartheid (1994) ; repères plutôt que frontières (AV-F-1-002).
  africain: [
    { id: "pharaohs", from: -3000, to: -665 },
    { id: "carthage", from: -664, to: -31 },
    { id: "roman", from: -30, to: 639 },
    { id: "islam", from: 640, to: 1234 },
    { id: "sahel", from: 1235, to: 1590 },
    { id: "atlantic", from: 1591, to: 1884 },
    { id: "colonial", from: 1885, to: 1950 },
    { id: "independence", from: 1951, to: 1993 },
    { id: "contemporary", from: 1994, to: null },
  ],
  // Conquête de Zhou (1046 av. J.-C.), Chandragupta Maurya (321 av. J.-C.), fin des Han (220),
  // Tang (618), Song (960), Gengis Khan (1206), Panipat (1526), guerre de l'opium (1839), fin de
  // la guerre du Pacifique (1945) ; repères plutôt que frontières (AV-S-1-002).
  asiatique: [
    { id: "bronze", from: -2000, to: -1046 },
    { id: "zhou", from: -1045, to: -322 },
    { id: "empires", from: -321, to: 220 },
    { id: "classical", from: 221, to: 617 },
    { id: "tang", from: 618, to: 959 },
    { id: "song", from: 960, to: 1205 },
    { id: "mongol", from: 1206, to: 1525 },
    { id: "gunpowder", from: 1526, to: 1838 },
    { id: "colonial", from: 1839, to: 1945 },
    { id: "contemporary", from: 1946, to: null },
  ],
  // Chronologie mésoaméricaine et andine usuelle (classique, postclassique), puis césures de
  // 1492, 1572 (chute de Vilcabamba), 1776, 1826 et 1914 (AV-A-1-003).
  ameriques: [
    { id: "classic", from: 250, to: 899 },
    { id: "postclassic", from: 900, to: 1491 },
    { id: "conquest", from: 1492, to: 1571 },
    { id: "colonial", from: 1572, to: 1775 },
    { id: "independence", from: 1776, to: 1825 },
    { id: "nations", from: 1826, to: 1913 },
    { id: "contemporary", from: 1914, to: null },
  ],
  // Périodisation de l'histoire mondiale (Bentley et Ziegler, *Traditions & Encounters* ;
  // McNeill) : effondrement de l'âge du bronze (vers 1200 av. J.-C.), âge axial (vers 500 av.
  // J.-C.), vers 500, 1450, 1800, 1914 et 1946 ; repères plutôt que frontières (AV-M-1-001).
  // Histoire du christianisme (Chadwick, MacCulloch) : Grégoire le Grand (590), schisme de 1054,
  // Grand Schisme d'Occident (1378), Réforme (1517), traités de Westphalie (1648), Révolution
  // (1789), Première Guerre mondiale (1914) ; repères plutôt que frontières (AV-C-1-002).
  chretien: [
    { id: "lateAntiquity", from: 301, to: 589 },
    { id: "earlyMedieval", from: 590, to: 1053 },
    { id: "schism", from: 1054, to: 1377 },
    { id: "lateMedieval", from: 1378, to: 1516 },
    { id: "reformation", from: 1517, to: 1647 },
    { id: "confessional", from: 1648, to: 1788 },
    { id: "revolutions", from: 1789, to: 1913 },
    { id: "contemporary", from: 1914, to: null },
  ],
  // Histoire du bouddhisme (Harvey, _An Introduction to Buddhism_) : mission de Mahinda (vers 247
  // av. J.-C.), Sui et Tang (vers 500), royaumes theravāda (vers 1000), Tsongkhapa et les
  // dalaï-lamas (vers 1400), colonisation (1840), indépendances (1946) ; repères (AV-B-1-002).
  bouddhiste: [
    { id: "spread", from: -250, to: 499 },
    { id: "golden", from: 500, to: 999 },
    { id: "theravada", from: 1000, to: 1399 },
    { id: "lamas", from: 1400, to: 1839 },
    { id: "colonial", from: 1840, to: 1945 },
    { id: "contemporary", from: 1946, to: null },
  ],
  // Périodisation usuelle de l'Inde (Thapar, _Early India_) : époque védique, Mauryas et
  // Nanda, Gupta (320), royaumes régionaux (650), sultanat de Delhi (1206), Moghols (1526),
  // Raj (1818), indépendance (1947) ; repères (AV-B-1-002).
  hindou: [
    { id: "vedic", from: -1200, to: -501 },
    { id: "ancient", from: -500, to: 319 },
    { id: "gupta", from: 320, to: 649 },
    { id: "regional", from: 650, to: 1205 },
    { id: "sultanates", from: 1206, to: 1525 },
    { id: "marathas", from: 1526, to: 1817 },
    { id: "colonial", from: 1818, to: 1946 },
    { id: "contemporary", from: 1947, to: null },
  ],
  // Périodisation usuelle de l'histoire juive (Barnavi, _Histoire universelle des Juifs_) :
  // exil de Babylone (586 av. J.-C.), destruction du Second Temple (70), conquête arabe (638),
  // fin des gueonim (1038), expulsion d'Espagne (1492), édit de tolérance (1782), État
  // d'Israël (1948) ; repères (AV-J-1-003).
  juif: [
    { id: "firstTemple", from: -1050, to: -587 },
    { id: "secondTemple", from: -586, to: 70 },
    { id: "talmudic", from: 71, to: 637 },
    { id: "geonic", from: 638, to: 1038 },
    { id: "medieval", from: 1039, to: 1491 },
    { id: "earlyModern", from: 1492, to: 1781 },
    { id: "emancipation", from: 1782, to: 1947 },
    { id: "contemporary", from: 1948, to: null },
  ],
  mondial: [
    { id: "bronze", from: -3000, to: -1201 },
    { id: "iron", from: -1200, to: -501 },
    { id: "classical", from: -500, to: 499 },
    { id: "postclassical", from: 500, to: 1449 },
    { id: "earlyModern", from: 1450, to: 1799 },
    { id: "industrial", from: 1800, to: 1913 },
    { id: "worldWars", from: 1914, to: 1945 },
    { id: "contemporary", from: 1946, to: null },
  ],
};

/** Ère contenant l'année, ou `undefined`. */
export function eraAt(eras: readonly Era[], year: number): Era | undefined {
  return eras.find((era) => era.from <= year && (era.to === null || year <= era.to));
}

/**
 * Échelle de la frise, comme la maquette : chaque ère a la même largeur, et l'année avance
 * proportionnellement à l'intérieur de son ère. Les ères courtes (califes rachidun, 51 ans)
 * restent lisibles à côté des longues.
 */
export interface EraScale {
  /** Ères visibles, bornées à `[min, max]`. */
  segments: { era: Era; from: number; to: number }[];
  /** Position (0 à 1) d'une année. */
  position: (year: number) => number;
  /** Année à une position (0 à 1). */
  yearAt: (position: number) => number;
}

export function eraScale(eras: readonly Era[], min: number, max: number): EraScale {
  const segments = eras
    .filter((era) => (era.to ?? max) >= min && era.from <= max)
    .map((era) => ({ era, from: Math.max(era.from, min), to: Math.min(era.to ?? max, max) }));
  // Sans ère, une seule bande de min à max.
  if (segments.length === 0)
    segments.push({ era: { id: "all", from: min, to: max }, from: min, to: max });
  const n = segments.length;
  const position = (year: number) => {
    const y = Math.min(max, Math.max(min, year));
    const i = segments.findIndex((s) => y <= s.to);
    const s = segments[i === -1 ? n - 1 : i]!;
    return (i === -1 ? n - 1 : i) / n + Math.min(1, (y - s.from) / (s.to - s.from + 1)) / n;
  };
  const yearAt = (pos: number) => {
    const p = Math.min(1, Math.max(0, pos));
    const i = Math.min(n - 1, Math.floor(p * n));
    const s = segments[i]!;
    const within = p * n - i;
    // Tolérance : la position d'une année retombe sur cette année malgré les arrondis.
    return Math.min(s.to, s.from + Math.floor(within * (s.to - s.from + 1) + 1e-6));
  };
  return { segments, position, yearAt };
}

/** Lecture automatique : année suivante, ou `null` arrivé au bout. */
export function nextYear(year: number, max: number): number | null {
  if (year >= max) return null;
  // L'année 0 n'existe pas : 1 av. J.-C. est suivi de 1 ap. J.-C.
  return year === -1 ? 1 : year + 1;
}

/** Vitesse de lecture, en années par seconde. */
export const SPEED = 10;
