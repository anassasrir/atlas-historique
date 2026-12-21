/**
 * Œuvres de la rubrique « Culture » (ticket 94) : liste faite à la main (data/curated/works.csv),
 * complétée par Wikidata (titres, auteurs, année, prix, UNESCO, image). Le critère affiché vient
 * toujours de Wikidata, jamais de la liste.
 */
import type { Localized } from "../../src/db/schema";
import { WORK_KINDS, type WorkKind, type WorkPrize } from "../../src/lib/works";
import { refs } from "./graph";
import { SACRED } from "./illustrations";
import { parseCsv } from "./lib/csv";
import type { WbEntity } from "./wikidata/entities";
import { bestClaims, labels, wikipediaTitles, yearsOf } from "./wikidata/parse";

/** Auteurs affichés au plus. */
export const AUTHORS_MAX = 2;

/** Prix retenus : élément Wikidata et clé d'affichage, du plus important au moins important. */
const PRIZES: readonly [string, WorkPrize][] = [
  ["Q179808", "palme-dor"],
  ["Q209459", "lion-dor"],
  ["Q154590", "ours-dor"],
  ["Q102427", "oscar-film"],
  ["Q105304", "oscar-international"],
  ["Q844804", "grand-prix-cannes"],
  ["Q1700510", "leopard-dor"],
  ["Q777921", "film-europeen"],
  ["Q645595", "cesar"],
  ["Q734335", "louis-delluc"],
  ["Q187300", "goncourt"],
  ["Q833633", "pulitzer"],
  ["Q2052291", "booker-international"],
  ["Q731542", "strega"],
  ["Q944048", "nin"],
  ["Q1362723", "dublin"],
  ["Q904528", "grammy-album"],
  ["Q40734", "cent-livres"],
];

/** Listes de l'UNESCO (P3259) : liste représentative, chefs-d'œuvre proclamés de 2001 à 2005. */
const UNESCO = new Set(["Q110319947", "Q877988"]);

/** Propriétés des auteurs, de la préférée à la suivante. */
const AUTHORS: Record<WorkKind, readonly string[]> = {
  film: ["P57"],
  livre: ["P50"],
  musique: ["P86", "P175"],
};

export interface CuratedWork {
  wikidataId: string;
  kind: WorkKind;
  polity: string;
  /** Année saisie à la main ; `null` : aucune année à afficher ; absente : celle de Wikidata. */
  year?: number | null;
  name: Localized;
  /** Auteurs saisis à la main quand Wikidata n'en a pas ou en donne d'autres (interprètes). */
  authors?: string[];
  /** Inscription à l'UNESCO saisie à la main (année), absente de Wikidata. */
  unesco: boolean;
}

export function readWorks(csv: string, polities: ReadonlySet<string>): CuratedWork[] {
  const file = "works.csv";
  const seen = new Set<string>();
  return parseCsv(csv).map((row, index) => {
    const line = index + 2;
    const wikidataId = row.wikidata_id ?? "";
    if (!/^Q\d+$/.test(wikidataId))
      throw new Error(`${file} ligne ${line} : identifiant « ${wikidataId} »`);
    if (seen.has(wikidataId)) throw new Error(`${file} ligne ${line} : ${wikidataId} en double`);
    seen.add(wikidataId);
    const kind = row.kind as WorkKind;
    if (!WORK_KINDS.includes(kind)) throw new Error(`${file} ligne ${line} : type « ${row.kind} »`);
    const polity = row.polity ?? "";
    if (!polities.has(polity)) throw new Error(`${file} ligne ${line} : pays « ${polity} »`);
    if (row.year && !/^(-|-?\d+)$/.test(row.year))
      throw new Error(`${file} ligne ${line} : année « ${row.year} »`);
    const authors = (row.authors ?? "").split(";").filter(Boolean);
    if (authors.some((a) => !/^Q\d+$/.test(a)))
      throw new Error(`${file} ligne ${line} : auteurs « ${row.authors} »`);
    if (row.unesco && !/^\d{4}$/.test(row.unesco))
      throw new Error(`${file} ligne ${line} : UNESCO « ${row.unesco} »`);
    const name: Localized = {};
    for (const l of ["fr", "en", "ar"] as const) if (row[`name_${l}`]) name[l] = row[`name_${l}`];
    return {
      wikidataId,
      kind,
      polity,
      ...(row.year ? { year: row.year === "-" ? null : Number(row.year) } : {}),
      name,
      ...(authors.length > 0 ? { authors } : {}),
      unesco: !!row.unesco,
    };
  });
}

/** Auteurs d'une œuvre (identifiants Wikidata). */
export function authorsOf(entity: WbEntity, kind: WorkKind): string[] {
  for (const property of AUTHORS[kind]) {
    const ids = refs(entity, property);
    if (ids.length > 0) return ids.slice(0, AUTHORS_MAX);
  }
  return [];
}

/**
 * Année de sortie (P577), de première (P1191) ou de création (P571). Une musique sans auteur est un
 * genre, une danse ou un instrument : Wikidata lui donne parfois une année, trompeuse (jazz : 1917).
 */
export function workYear(entity: WbEntity, kind: WorkKind): number | null {
  if (kind === "musique" && authorsOf(entity, kind).length === 0) return null;
  for (const property of ["P577", "P1191", "P571"]) {
    const years = yearsOf(entity, property).map((y) => y.year);
    if (years.length > 0) return Math.min(...years);
  }
  return null;
}

export function workPrize(entity: WbEntity): WorkPrize | null {
  const awards = new Set(refs(entity, "P166"));
  return PRIZES.find(([id]) => awards.has(id))?.[1] ?? null;
}

/** Fichier Commons d'une œuvre : l'affiche libre d'un film, sinon son image. */
export function workImage(entity: WbEntity): string | null {
  for (const property of ["P3383", "P18"]) {
    const file = bestClaims(entity, property)[0]?.mainsnak.datavalue?.value;
    if (typeof file === "string" && !SACRED.test(file)) return file;
  }
  return null;
}

export interface WorkRecord {
  wikidataId: string;
  kind: WorkKind;
  polity: string;
  name: Localized;
  year: number | null;
  authors: { wikidataId: string; name: Localized }[];
  prize: WorkPrize | null;
  unesco: boolean;
  languages: number;
  wikipedia: Localized;
  image: string | null;
}

/** Œuvres de la liste complétées par Wikidata ; `missing` : éléments introuvables ou sans titre. */
export function buildWorks(
  curated: readonly CuratedWork[],
  entities: ReadonlyMap<string, WbEntity>,
  languages: ReadonlyMap<string, number>,
): { works: WorkRecord[]; missing: string[] } {
  const works: WorkRecord[] = [];
  const missing: string[] = [];
  for (const c of curated) {
    const entity = entities.get(c.wikidataId);
    const name = { ...(entity ? labels(entity) : {}), ...c.name };
    if (!entity || entity.missing !== undefined || Object.keys(name).length === 0) {
      missing.push(c.wikidataId);
      continue;
    }
    works.push({
      wikidataId: c.wikidataId,
      kind: c.kind,
      polity: c.polity,
      name,
      year: c.year === undefined ? workYear(entity, c.kind) : c.year,
      authors: (c.authors ?? authorsOf(entity, c.kind)).flatMap((id) => {
        const author = entities.get(id);
        return author ? [{ wikidataId: id, name: labels(author) }] : [];
      }),
      prize: workPrize(entity),
      unesco: c.unesco || refs(entity, "P3259").some((id) => UNESCO.has(id)),
      languages: languages.get(c.wikidataId) ?? 0,
      wikipedia: wikipediaTitles(entity),
      image: workImage(entity),
    });
  }
  return { works, missing };
}
