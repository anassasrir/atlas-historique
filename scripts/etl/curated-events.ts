/**
 * Batailles ajoutées à la main (data/curated/events.csv, étape 3.4). Le pipeline trouve les
 * batailles par leurs belligérants sur Wikidata (P710) ; certaines grandes batailles n'en ont pas
 * (siège de Jérusalem de 1099, Yarmouk) ou citent la dynastie sous un autre identifiant (Hattin).
 * Elles sont rattachées ici à leurs dynasties, avec une position quand Wikidata n'en donne pas.
 */
import { parseCsv } from "./lib/csv";

export interface CuratedEvent {
  wikidataId: string;
  /** Identifiants Wikidata des dynasties belligérantes. */
  polities: string[];
  /** Position saisie (longitude, latitude), à défaut celle de Wikidata. */
  location: [number, number] | null;
}

/** Lit la liste ; `slugs` : slug → identifiant Wikidata des dynasties de l'atlas. */
export function readCuratedEvents(csv: string, slugs: ReadonlyMap<string, string>): CuratedEvent[] {
  const file = "events.csv";
  const seen = new Set<string>();
  return parseCsv(csv).map((row, index) => {
    const line = index + 2;
    const wikidataId = row.wikidata_id ?? "";
    if (!/^Q\d+$/.test(wikidataId) || seen.has(wikidataId))
      throw new Error(
        `${file} ligne ${line} : identifiant « ${wikidataId} » invalide ou en double`,
      );
    seen.add(wikidataId);
    const polities = (row.polities ?? "").split("|").map((slug) => {
      const id = slugs.get(slug);
      if (!id) throw new Error(`${file} ligne ${line} : dynastie « ${slug} » inconnue`);
      return id;
    });
    let location: [number, number] | null = null;
    if (row.lon || row.lat) {
      const lon = Number(row.lon);
      const lat = Number(row.lat);
      if (!row.lon || !row.lat || !(Math.abs(lon) <= 180 && Math.abs(lat) <= 90))
        throw new Error(`${file} ligne ${line} : position « ${row.lon}, ${row.lat} »`);
      location = [lon, lat];
    }
    return { wikidataId, polities, location };
  });
}
