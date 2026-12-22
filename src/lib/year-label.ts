/**
 * Libellé de la frise : quelle phrase afficher et avec quelles valeurs.
 * Les phrases elles-mêmes sont dans messages/*.json (clés `timeline.*`).
 */
import { century, hijriLabel, hijriYears, toRoman } from "./calendar";

export type Calendar = "gregorian" | "hijri";

export interface YearLabel {
  key: "yearLine" | "yearLineBeforeHijra" | "yearLineGregorian" | "yearLineBce";
  /** Valeurs de la phrase ; `year` en texte pour éviter le séparateur de milliers (« 1 099 »). */
  values: { year: string; hijri?: string };
  /** Valeurs de `timeline.century` : chiffres romains (fr), ordinal (en), nombre (ar). */
  centuryValues: CenturyValues;
  /** Siècle hégirien (de la première année hégirienne), pour `timeline.hijriCentury`. */
  hijriCenturyValues?: CenturyValues;
}

type CenturyValues = { roman: string; first: "yes" | "no"; n: number };

export const centuryValuesOf = (n: number): CenturyValues => ({
  roman: toRoman(Math.abs(n)),
  first: Math.abs(n) === 1 ? "yes" : "no",
  n: Math.abs(n),
});

/** Phrase du siècle : `timeline.centuryBce` avant notre ère (« XVe siècle av. J.-C. »). */
export const centuryKey = (n: number): "timeline.century" | "timeline.centuryBce" =>
  n < 0 ? "timeline.centuryBce" : "timeline.century";

export function yearLabel(year: number, calendars: readonly Calendar[]): YearLabel {
  const centuryValues = centuryValuesOf(century(year));
  // Avant notre ère : année et siècle sans signe, la phrase porte l'ère (« 1500 av. J.-C. »).
  if (year < 0) return { key: "yearLineBce", values: { year: String(-year) }, centuryValues };
  const values = { year: String(year) };
  if (!calendars.includes("hijri")) return { key: "yearLineGregorian", values, centuryValues };
  const hijri = hijriLabel(year);
  if (hijri === null) return { key: "yearLineBeforeHijra", values, centuryValues };
  const hijriCenturyValues = centuryValuesOf(century(hijriYears(year)![0]));
  return { key: "yearLine", values: { ...values, hijri }, centuryValues, hijriCenturyValues };
}

/** Forme courte d'une ligne d'année, sans les siècles (frise sur téléphone) : « 1099 · 492-493 H ». */
export function shortKey(key: YearLabel["key"]): "yearShortHijri" | "yearShortBce" | "yearShort" {
  if (key === "yearLine") return "yearShortHijri";
  if (key === "yearLineBce") return "yearShortBce";
  return "yearShort";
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

/** Année d'une période, avec l'ère quand elle est avant notre ère : « 100 av. J.-C. ». */
export function yearText(year: number, locale: string): string {
  if (year >= 0) return String(year);
  const n = String(-year);
  return locale === "ar" ? `${n} ق.م` : locale === "en" ? `${n} BC` : `${n} av. J.-C.`;
}
