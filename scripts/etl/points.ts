/**
 * Repères nommés (étape 3) : royaumes et dynasties sans forme connue, placés à leur centre attesté.
 * Exemple : le royaume de l'Aurès (Koceïla, la Kahina), absent de Cliopatria, dont l'étendue
 * n'est pas connue. Saisis dans data/curated/polity-points.csv ; aucune frontière n'est inventée.
 */
import { parseCsv } from "./lib/csv";
import type { WbEntity } from "./wikidata/entities";
import { labels, pickYear } from "./wikidata/parse";

export interface CuratedPoint {
  wikidataId: string;
  slug: string;
  lon: number;
  lat: number;
  /** Dynastie de l'atlas (couleur, légende) ou voisin (gris). */
  inAtlas: boolean;
  /** Dates saisies ; à défaut, celles de Wikidata (P571, P576). */
  from: number | null;
  to: number | null;
}

const optionalYear = (value: string | undefined, file: string, line: number) => {
  if (!value) return null;
  const year = Number(value);
  if (!Number.isInteger(year)) throw new Error(`${file} ligne ${line} : année « ${value} »`);
  return year;
};

export function readCuratedPoints(csv: string): CuratedPoint[] {
  const file = "polity-points.csv";
  return parseCsv(csv).map((row, index) => {
    const line = index + 2;
    const wikidataId = row.wikidata_id ?? "";
    if (!/^Q\d+$/.test(wikidataId))
      throw new Error(`${file} ligne ${line} : identifiant « ${wikidataId} »`);
    const lon = Number(row.lon);
    const lat = Number(row.lat);
    if (!(Math.abs(lon) <= 180 && Math.abs(lat) <= 90) || row.lon === "" || row.lat === "")
      throw new Error(`${file} ligne ${line} : coordonnées « ${row.lon}, ${row.lat} »`);
    if (row.in_atlas !== "oui" && row.in_atlas !== "non")
      throw new Error(`${file} ligne ${line} : in_atlas doit valoir oui ou non`);
    return {
      wikidataId,
      slug: row.slug ?? "",
      lon,
      lat,
      inAtlas: row.in_atlas === "oui",
      from: optionalYear(row.from, file, line),
      to: optionalYear(row.to, file, line),
    };
  });
}

export interface PolityPoint {
  slug: string;
  wikidataId: string;
  lon: number;
  lat: number;
  inAtlas: boolean;
  /** Dates du royaume (affichées). */
  start: number;
  end: number;
  /** Années où le repère est montré : début ramené à celui de l'atlas. */
  from: number;
  to: number;
  name: { fr: string; en: string; ar: string };
}

/**
 * Complète un repère avec Wikidata (noms, dates manquantes). Un repère sans date de début ou de
 * fin, ni saisie ni sur Wikidata, est écarté (renvoie null) : on ne sait pas quand l'afficher.
 * Le début est ramené à `minYear` (début de l'atlas).
 */
export function buildPoint(
  point: CuratedPoint,
  entity: WbEntity | undefined,
  minYear: number,
): PolityPoint | null {
  const start = point.from ?? (entity ? pickYear(entity, "P571", "earliest")?.year : undefined);
  const end = point.to ?? (entity ? pickYear(entity, "P576", "latest")?.year : undefined);
  if (start == null || end == null || end < minYear) return null;
  const l = entity ? labels(entity) : {};
  const en = l.en ?? point.slug;
  return {
    slug: point.slug,
    wikidataId: point.wikidataId,
    lon: point.lon,
    lat: point.lat,
    inAtlas: point.inAtlas,
    start,
    end,
    from: Math.max(start, minYear),
    to: end,
    name: { fr: l.fr ?? en, en, ar: l.ar ?? en },
  };
}
