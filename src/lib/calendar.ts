/**
 * Double calendrier grégorien / hégirien.
 *
 * L'atlas raisonne en années grégoriennes (entiers, négatifs avant notre ère). L'année hégirienne
 * est calculée à l'affichage, jamais stockée. Une année grégorienne recouvre deux années hégiriennes
 * (l'année hégirienne dure environ 354 jours) : 1099 → 492-493 H.
 *
 * Calcul : calendrier hégirien tabulaire (« civil »), époque le 16 juillet 622 julien. Les dates
 * antérieures à 1583 sont lues dans le calendrier julien, comme le font les historiens.
 */

/** Jour julien (à midi) du 1er janvier 1 de l'Hégire, calendrier tabulaire civil. */
const HIJRI_EPOCH_JDN = 1948440;
/** Première année entièrement grégorienne (réforme d'octobre 1582). */
const FIRST_GREGORIAN_YEAR = 1583;

/** Numéro de jour julien d'une date, julienne avant 1583, grégorienne ensuite. */
export function julianDayNumber(year: number, month: number, day: number): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  const base = day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4);
  if (year < FIRST_GREGORIAN_YEAR) return base - 32083;
  return base - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
}

/** Année hégirienne (tabulaire) d'un jour julien ; 0 ou moins avant l'Hégire. */
export function hijriYearOfJdn(jdn: number): number {
  return Math.floor((30 * (jdn - HIJRI_EPOCH_JDN) + 10646) / 10631);
}

/**
 * Années hégiriennes recouvertes par une année grégorienne, ou `null` si l'année est entièrement
 * antérieure à l'Hégire. Pour 622, seule l'année 1 est retenue (l'Hégire commence en juillet).
 */
export function hijriYears(year: number): readonly [number, number] | null {
  const first = hijriYearOfJdn(julianDayNumber(year, 1, 1));
  const last = hijriYearOfJdn(julianDayNumber(year, 12, 31));
  if (last < 1) return null;
  return [Math.max(first, 1), last];
}

/** Libellé hégirien : « 492-493 », ou « 1 » si une seule année. `null` avant l'Hégire. */
export function hijriLabel(year: number): string | null {
  const years = hijriYears(year);
  if (!years) return null;
  const [first, last] = years;
  return first === last ? String(first) : `${first}-${last}`;
}

/** Siècle d'une année (1099 → 11, 1100 → 11, 1101 → 12) ; négatif avant notre ère. */
export function century(year: number): number {
  if (year === 0) throw new RangeError("L'année 0 n'existe pas.");
  return year > 0 ? Math.ceil(year / 100) : -Math.ceil(-year / 100);
}

const ROMAN: ReadonlyArray<readonly [number, string]> = [
  [1000, "M"],
  [900, "CM"],
  [500, "D"],
  [400, "CD"],
  [100, "C"],
  [90, "XC"],
  [50, "L"],
  [40, "XL"],
  [10, "X"],
  [9, "IX"],
  [5, "V"],
  [4, "IV"],
  [1, "I"],
];

/** Chiffres romains (siècles) : 11 → « XI ». */
export function toRoman(value: number): string {
  if (!Number.isInteger(value) || value < 1 || value > 3999) {
    throw new RangeError(`Hors des chiffres romains : ${value}`);
  }
  let rest = value;
  let out = "";
  for (const [n, symbol] of ROMAN) {
    while (rest >= n) {
      out += symbol;
      rest -= n;
    }
  }
  return out;
}

/**
 * Ramène une année dans les bornes d'un atlas ; une valeur illisible donne `fallback`.
 * L'année 0 n'existe pas : on passe de 1 av. J.-C. à 1 ap. J.-C., dans le sens du déplacement
 * depuis `fallback` (l'année courante).
 */
export function clampYear(raw: unknown, min: number, max: number, fallback: number): number {
  const value = typeof raw === "string" ? Number.parseInt(raw, 10) : Number(raw);
  if (!Number.isFinite(value)) return fallback;
  const year = Math.min(max, Math.max(min, Math.trunc(value)));
  return year === 0 ? (fallback < 0 ? 1 : -1) : year;
}
