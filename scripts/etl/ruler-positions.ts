/**
 * Listes relues qui rattachent des souverains Wikidata aux dynasties.
 *
 * - `data/curated/ruler-positions.csv` : fonctions de souverain par dynastie. Sur Wikidata, un règne
 *   est une déclaration « fonction occupée » (P39) visant une fonction comme « calife abbasside ».
 *   Toutes les fonctions ne renvoient pas à leur dynastie (« Umayyad Caliph » n'a pas de
 *   juridiction), d'où cette liste. Une fonction peut servir à plusieurs dynasties (« Sultan of Egypt »).
 * - `data/curated/ruler-families.csv` : familles régnantes (P53 « famille » des personnes). Un membre
 *   de la famille qui porte un titre générique (sultan, émir, imam…) compte comme souverain.
 */
import { parseCsv } from "./lib/csv";

/** Identifiant Wikidata (colonne `column`) → identifiants Wikidata des dynasties (colonne `slug`). */
function readSlugMap(
  csv: string,
  file: string,
  column: string,
  wikidataBySlug: ReadonlyMap<string, string>,
): Map<string, string[]> {
  const result = new Map<string, string[]>();
  parseCsv(csv).forEach((row, index) => {
    const line = index + 2;
    const id = row[column] ?? "";
    const slug = row.slug ?? "";
    if (!/^Q\d+$/.test(id)) throw new Error(`${file} ligne ${line} : identifiant « ${id} »`);
    const polity = wikidataBySlug.get(slug);
    if (!polity) throw new Error(`${file} ligne ${line} : slug ${slug} absent de polities.csv`);
    const list = result.get(id) ?? [];
    if (list.includes(polity)) throw new Error(`${file} ligne ${line} : ${id} déjà lié à ${slug}`);
    result.set(id, [...list, polity]);
  });
  return result;
}

/** Fonction → dynasties qu'elle désigne. */
export function readRulerPositions(csv: string, wikidataBySlug: ReadonlyMap<string, string>) {
  return readSlugMap(csv, "ruler-positions.csv", "position_id", wikidataBySlug);
}

/** Famille régnante → dynasties. */
export function readRulerFamilies(csv: string, wikidataBySlug: ReadonlyMap<string, string>) {
  return readSlugMap(csv, "ruler-families.csv", "family_id", wikidataBySlug);
}

/**
 * Chaque dynastie est aussi sa propre famille : sur Wikidata, les souverains d'une dynastie
 * renvoient souvent à elle par « famille » (P53), avec le même identifiant (Zengides, Rassoulides…).
 * Les familles de ruler-families.csv restent prioritaires.
 */
export function withSelfFamilies(
  families: ReadonlyMap<string, string[]>,
  polityIds: readonly string[],
): Map<string, string[]> {
  const result = new Map(families);
  for (const id of polityIds) if (!result.has(id)) result.set(id, [id]);
  return result;
}
