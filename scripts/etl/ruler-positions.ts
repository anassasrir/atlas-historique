/**
 * Fonctions de souverain par dynastie (data/curated/ruler-positions.csv) : sur Wikidata, un règne
 * est une déclaration « fonction occupée » (P39) visant une fonction comme « calife abbasside ».
 * Toutes les fonctions ne renvoient pas à leur dynastie (« Umayyad Caliph » n'a pas de juridiction),
 * d'où cette liste relue. Une fonction peut servir à plusieurs dynasties (« Sultan of Egypt »).
 */
import { parseCsv } from "./lib/csv";

/** Fonction → identifiants Wikidata des dynasties qu'elle désigne. */
export function readRulerPositions(
  csv: string,
  wikidataBySlug: ReadonlyMap<string, string>,
): Map<string, string[]> {
  const result = new Map<string, string[]>();
  parseCsv(csv).forEach((row, index) => {
    const line = index + 2;
    const position = row.position_id ?? "";
    const slug = row.slug ?? "";
    if (!/^Q\d+$/.test(position))
      throw new Error(`ruler-positions.csv ligne ${line} : identifiant « ${position} »`);
    const polity = wikidataBySlug.get(slug);
    if (!polity)
      throw new Error(`ruler-positions.csv ligne ${line} : slug ${slug} absent de polities.csv`);
    const list = result.get(position) ?? [];
    if (list.includes(polity))
      throw new Error(`ruler-positions.csv ligne ${line} : ${position} déjà lié à ${slug}`);
    result.set(position, [...list, polity]);
  });
  return result;
}
