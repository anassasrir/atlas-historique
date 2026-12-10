/**
 * Libellé de la frise : quelle phrase afficher et avec quelles valeurs.
 * Les phrases elles-mêmes sont dans messages/*.json (clés `timeline.*`).
 */
import { century, hijriLabel, toRoman } from "./calendar";

export type Calendar = "gregorian" | "hijri";

export interface YearLabel {
  key: "yearLine" | "yearLineBeforeHijra" | "yearLineGregorian";
  /** Valeurs de la phrase ; `year` en texte pour éviter le séparateur de milliers (« 1 099 »). */
  values: { year: string; hijri?: string };
  /** Valeurs de `timeline.century` : chiffres romains (fr), ordinal (en), nombre (ar). */
  centuryValues: { roman: string; first: "yes" | "no"; n: number };
}

export function yearLabel(year: number, calendars: readonly Calendar[]): YearLabel {
  const n = century(year);
  const centuryValues = { roman: toRoman(Math.abs(n)), first: n === 1 ? "yes" : "no", n } as const;
  const values = { year: String(year) };
  if (!calendars.includes("hijri")) return { key: "yearLineGregorian", values, centuryValues };
  const hijri = hijriLabel(year);
  if (hijri === null) return { key: "yearLineBeforeHijra", values, centuryValues };
  return { key: "yearLine", values: { ...values, hijri }, centuryValues };
}

const LRI = "⁦";
const PDI = "⁩";

/**
 * Isole un nombre ou un intervalle (« 492-493 ») de gauche à droite dans un texte arabe : sans
 * cela, l'algorithme bidirectionnel l'affiche à l'envers (« 493-492 »).
 */
export function isolateLtr(value: string): string {
  return `${LRI}${value}${PDI}`;
}
