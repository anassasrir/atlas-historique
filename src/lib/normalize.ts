/**
 * Normalisation pour la recherche (colonne `entities.search_text`, index trigramme) :
 * « Youssef ibn Tâchfîn », « يُوسُف بن تاشفين » et « YOUSSEF » doivent se retrouver.
 *
 * - latin : minuscules, accents retirés (décomposition NFD) ;
 * - arabe : voyelles brèves et signes (tashkil), tatwil retirés ; alef, ya et ta marbuta unifiés.
 */
const ARABIC_MARKS = /[ؐ-ًؚ-ٰٟۖ-ۭـ]/g;
const LATIN_MARKS = /\p{M}/gu;

export function normalizeForSearch(text: string): string {
  return text
    .replace(ARABIC_MARKS, "")
    .replace(/[آأإٱ]/g, "ا") // آ أ إ ٱ → ا
    .replace(/ى/g, "ي") // ى → ي
    .replace(/ة/g, "ه") // ة → ه
    .normalize("NFD")
    .replace(LATIN_MARKS, "")
    .normalize("NFC")
    .toLowerCase()
    .replace(/[\s\p{P}]+/gu, " ")
    .trim();
}

/** Texte de recherche d'une entité : noms et variantes normalisés, sans doublons. */
export function searchText(names: readonly (string | undefined)[]): string {
  const seen = new Set<string>();
  for (const name of names) {
    if (!name) continue;
    const normalized = normalizeForSearch(name);
    if (normalized) seen.add(normalized);
  }
  return [...seen].join(" | ");
}
