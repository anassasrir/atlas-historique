/**
 * Dates de vie d'un personnage. Une mort absente ne veut dire « vivant » que pour une naissance
 * récente ; plus tôt, la date est seulement inconnue.
 */
export type Life = readonly [born: number | null, died: number | null];

/** Âge au-delà duquel une mort absente est tenue pour inconnue. */
export const AGE_MAX = 105;

const thisYear = () => new Date().getFullYear();

/** Personne vivante : mort absente et naissance il y a moins de `AGE_MAX` ans. */
export const isLiving = ([born, died]: Life, now = thisYear()) =>
  died === null && born !== null && now - born <= AGE_MAX;

/**
 * « 1899 – 1986 », « 1977 – » pour une personne vivante, « 1210 – ? » pour une date inconnue.
 * `format` écrit chaque année (calendrier double).
 */
export function lifeText(life: Life, format: (year: number) => string = String, unknown = "?") {
  const [born, died] = life;
  const start = born === null ? unknown : format(born);
  if (isLiving(life)) return `${start} –`;
  return `${start} – ${died === null ? unknown : format(died)}`;
}
