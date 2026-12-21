/**
 * Une seule langue à l'écran : les fichiers publiés en français et en anglais ne contiennent pas
 * d'écriture arabe. Les introductions de Wikipédia en donnent dans leurs parenthèses (« en arabe :
 * … », persan, turc ottoman) ; elles sont retirées à l'export, la source reste liée.
 */
import { parseCsv } from "../lib/csv";
import type { Locale } from "./details";

const LETTER = "\\u0600-\\u06FF\\u0750-\\u077F\\u08A0-\\u08FF\\uFB50-\\uFDFF\\uFE70-\\uFEFF";
export const ARABIC_SCRIPT = new RegExp(`[${LETTER}]`);
/** Suite de mots arabes, avec leurs espaces, traits d'union et marques de sens. */
const RUN = new RegExp(`[${LETTER}](?:[${LETTER}\\u200B-\\u200F\\s.\\-]*[${LETTER}])?`, "g");
/** Parenthèses, avec un niveau d'imbrication. */
const PARENTHESES = /\s*\(((?:[^()]|\([^()]*\))*)\)/g;
/** Il ne reste que l'étiquette de la langue (« en arabe : », « Persian: », « ou »). */
const LABEL_ONLY =
  /^[\s\p{P}]*(?:[\p{L}'’ ]{0,40}:|(?:en |in )?\p{L}+|(?:en|in) [\p{L} ]+)?[\s\p{P}]*$/u;

/** Étiquette de langue restée seule quand les parenthèses de l'article sont mal fermées. */
const ORPHAN =
  /(?:\b(?:en|in)\s+)?(?<![\p{L}])(?:arabe|arabic|persan|persian|dari|ourdou|urdu|turc ottoman|ottoman turkish)(?:\/\p{L}+)?\s*:(?=\s*[,;)—])/giu;

/** Coupe aux virgules et points-virgules hors des parenthèses intérieures. */
function segments(text: string): { text: string; separator: string }[] {
  const out: { text: string; separator: string }[] = [];
  let depth = 0;
  let current = "";
  let separator = "";
  for (const char of text) {
    if (char === "(") depth++;
    if (char === ")") depth--;
    if (depth === 0 && /[;,،]/.test(char)) {
      out.push({ text: current, separator });
      current = "";
      separator = char === "،" ? "," : char;
    } else current += char;
  }
  return [...out, { text: current, separator }];
}

function cleanParentheses(whole: string, inner: string): string {
  if (!ARABIC_SCRIPT.test(inner)) return whole;
  const kept = segments(inner).flatMap(({ text, separator }) => {
    if (!ARABIC_SCRIPT.test(text)) return text.trim() ? [{ text: text.trim(), separator }] : [];
    const rest = text
      .replace(RUN, "")
      .replace(/:\s*\/\s*/, ": ")
      .replace(/\(\s*\)/g, "")
      .replace(/\s+/g, " ")
      .trim();
    return LABEL_ONLY.test(rest) ? [] : [{ text: rest, separator }];
  });
  if (kept.length === 0) return "";
  return ` (${kept.map((k, i) => (i === 0 ? k.text : `${k.separator} ${k.text}`)).join("")})`;
}

/** Texte sans écriture arabe ; vide s'il n'y avait rien d'autre. */
export function withoutArabic(text: string): string {
  if (!ARABIC_SCRIPT.test(text)) return text;
  return text
    .replace(PARENTHESES, cleanParentheses)
    .replace(RUN, "")
    .replace(ORPHAN, "")
    .replace(/[«“"]\s*[»”"]/g, "")
    .replace(/—\s*[;,]?\s*(?=—|\))/g, "")
    .replace(/\(\s*[,;]\s*/g, "(")
    .replace(/\(\s*\)/g, "")
    .replace(/ {2,}/g, " ")
    .replace(/ +([,.)])/g, "$1")
    .replace(/,(?:\s*,)+/g, ",")
    .trim();
}

/** Clés gardées telles quelles : nom arabe lu par la recherche, auteur d'une image (attribution). */
const KEPT = new Set(["ar", "author"]);

/** Données d'une langue sans écriture arabe : textes nettoyés, valeurs devenues vides retirées. */
export function oneLanguage<T>(data: T, locale: Locale): T {
  if (locale === "ar") return data;
  const clean = (value: unknown): unknown => {
    if (typeof value === "string") return withoutArabic(value);
    if (Array.isArray(value)) return value.map(clean).filter((v, i) => v !== "" || value[i] === "");
    if (value === null || typeof value !== "object") return value;
    return Object.fromEntries(
      Object.entries(value)
        .map(([key, v]) => [key, KEPT.has(key) ? v : clean(v), v] as const)
        .filter(([, cleaned, before]) => cleaned !== "" || before === "")
        .filter(([, c, b]) => !(Array.isArray(c) && c.length === 0 && (b as unknown[]).length > 0))
        .map(([key, cleaned]) => [key, cleaned]),
    );
  };
  return clean(data) as T;
}

/** Noms saisis à la main (`entity-names.csv`) ; une case vide garde le nom de Wikidata. */
export function applyEntityNames(
  entities: { wikidataId: string; name: Partial<Record<Locale, string>> }[],
  csv: string,
): number {
  const names = new Map(parseCsv(csv).map((row) => [row.wikidata_id, row]));
  let applied = 0;
  for (const entity of entities) {
    const row = names.get(entity.wikidataId);
    if (!row) continue;
    const { name_fr: fr, name_en: en, name_ar: ar } = row;
    entity.name = { ...entity.name, ...(fr && { fr }), ...(en && { en }), ...(ar && { ar }) };
    applied++;
  }
  return applied;
}
