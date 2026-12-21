/**
 * Repères nommés (étape 3) : royaumes et dynasties sans forme connue, placés à leur centre attesté.
 * Exemple : le royaume de l'Aurès (Koceïla, la Kahina), absent de Cliopatria, dont l'étendue
 * n'est pas connue. Saisis dans data/curated/polity-points.csv ; aucune frontière n'est inventée.
 * Une dynastie peut avoir plusieurs repères, un par siège attesté (ville ou région, colonne
 * `place`), chacun avec ses dates et sa source (`source`, clé de sources.yaml).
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
  /** Siège attesté (identifiant Wikidata de la ville ou de la région). */
  place: string | null;
  /** Ouvrage qui fonde le repère (clé de sources.yaml). */
  source: string | null;
  /** Rayon de la zone reconstituée autour du siège (km) ; null : pas de zone. */
  radiusKm: number | null;
  /** Zone tracée aussi par-dessus les formes connues (simple revendication, décision 0006). */
  overClaims: boolean;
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
    const place = row.place || null;
    if (place !== null && !/^Q\d+$/.test(place))
      throw new Error(`${file} ligne ${line} : lieu « ${place} »`);
    const source = row.source || null;
    if (source !== null && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(source))
      throw new Error(`${file} ligne ${line} : source « ${source} »`);
    const radiusKm = row.radius_km ? Number(row.radius_km) : null;
    if (radiusKm !== null && !(radiusKm > 0 && radiusKm <= 1000))
      throw new Error(`${file} ligne ${line} : rayon « ${row.radius_km} »`);
    const overClaims = row.over_claims || "";
    if (overClaims !== "" && overClaims !== "oui")
      throw new Error(`${file} ligne ${line} : over_claims doit valoir oui ou rester vide`);
    return {
      wikidataId,
      slug: row.slug ?? "",
      lon,
      lat,
      inAtlas: row.in_atlas === "oui",
      from: optionalYear(row.from, file, line),
      to: optionalYear(row.to, file, line),
      place,
      source,
      radiusKm,
      overClaims: overClaims === "oui",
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
  /** Nom du siège, quand le repère en a un. */
  place: { fr: string; en: string; ar: string } | null;
  source: string | null;
  radiusKm: number | null;
  overClaims: boolean;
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
  placeEntity?: WbEntity,
): PolityPoint | null {
  const start = point.from ?? (entity ? pickYear(entity, "P571", "earliest")?.year : undefined);
  const end = point.to ?? (entity ? pickYear(entity, "P576", "latest")?.year : undefined);
  if (start == null || end == null || end < minYear) return null;
  const l = entity ? labels(entity) : {};
  const en = l.en ?? point.slug;
  const p = placeEntity ? labels(placeEntity) : {};
  const placeEn = p.en ?? p.fr ?? point.place;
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
    place: placeEn ? { fr: p.fr ?? placeEn, en: placeEn, ar: p.ar ?? placeEn } : null,
    source: point.source,
    radiusKm: point.radiusKm,
    overClaims: point.overClaims,
  };
}
