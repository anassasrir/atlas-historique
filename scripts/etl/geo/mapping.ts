/**
 * Correspondance identifiant Wikidata → slug pour les formes : celle de polities.csv, plus les
 * exceptions de data/curated/geo-mapping.csv (Cliopatria cite parfois la dynastie et parfois l'État).
 */
import { parseCsv } from "../lib/csv";
import type { CuratedPolity } from "../polities";

export function slugByWikidata(
  polities: readonly CuratedPolity[],
  geoMappingCsv: string,
): Map<string, string> {
  const map = new Map(polities.map((p) => [p.wikidataId, p.slug]));
  const slugs = new Set(polities.map((p) => p.slug));
  parseCsv(geoMappingCsv).forEach((row, index) => {
    const line = index + 2;
    const id = row.wikidata_id ?? "";
    const slug = row.slug ?? "";
    if (!/^Q\d+$/.test(id))
      throw new Error(`geo-mapping.csv ligne ${line} : identifiant « ${id} »`);
    if (!slugs.has(slug))
      throw new Error(`geo-mapping.csv ligne ${line} : slug ${slug} absent de polities.csv`);
    if (map.has(id))
      throw new Error(`geo-mapping.csv ligne ${line} : ${id} déjà rattaché à ${map.get(id)}`);
    map.set(id, slug);
  });
  return map;
}
