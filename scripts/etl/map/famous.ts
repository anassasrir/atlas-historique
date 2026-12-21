/**
 * Fiches des personnages célèbres (modèle de la page Lumni, plan 2026-12-13) :
 * `public/atlas/musulman/famous.<langue>.json`, chargé à l'ouverture de la première fiche.
 *
 * - biographie : introduction Wikipédia (2 ou 3 paragraphes), dans la langue de la page, sinon
 *   en repli ;
 * - œuvres majeures : Wikidata P800 ;
 * - « contemporain de » : le repère de `data/curated/world-contemporaries.csv` dont la vie
 *   recouvre le plus celle du personnage (au moins `MIN_OVERLAP` ans).
 */
import type { Localized } from "../../../src/db/schema";
import type { FamousData, FamousRecord } from "../../../src/lib/map-layers";
import type { GraphEntity } from "../graph";
import { parseCsv } from "../lib/csv";
import { fallbacks, type Locale } from "./details";
import { lifeSpan } from "./figures";

/** Recouvrement minimal des deux vies pour parler de contemporains. */
export const MIN_OVERLAP = 10;

export interface Contemporary {
  wikidataId: string;
  name: Localized;
  born: number;
  died: number;
}

/** Lit `world-contemporaries.csv` ; vérifie identifiant, noms, dates et source. */
export function readContemporaries(csv: string): Contemporary[] {
  return parseCsv(csv).map((row, i) => {
    const where = `world-contemporaries.csv, ligne ${i + 2}`;
    const wikidataId = row.wikidata_id?.trim() ?? "";
    if (!/^Q\d+$/.test(wikidataId)) throw new Error(`${where} : identifiant « ${wikidataId} »`);
    const name: Localized = {};
    for (const lang of ["fr", "en", "ar"] as const) {
      const value = row[`name_${lang}`]?.trim();
      if (value) name[lang] = value;
    }
    if (!name.fr || !name.en) throw new Error(`${where} : nom français et anglais requis`);
    const born = Number(row.born);
    const died = Number(row.died);
    if (!row.born || !row.died || !Number.isInteger(born) || !Number.isInteger(died) || died < born)
      throw new Error(`${where} : dates « ${row.born} », « ${row.died} »`);
    if (!row.source?.trim()) throw new Error(`${where} : source manquante`);
    return { wikidataId, name, born, died };
  });
}

/**
 * Repère dont la vie recouvre le plus celle du personnage ; le plus ancien à égalité. `self` :
 * identifiant du personnage, qui n'est pas son propre contemporain (Charlemagne est un repère).
 */
export function contemporaryOf(
  life: [number, number],
  list: readonly Contemporary[],
  self?: string,
): Contemporary | undefined {
  let best: Contemporary | undefined;
  let bestOverlap = MIN_OVERLAP - 1;
  for (const c of list) {
    if (c.wikidataId === self) continue;
    const overlap = Math.min(life[1], c.died) - Math.max(life[0], c.born);
    if (overlap > bestOverlap) {
      best = c;
      bestOverlap = overlap;
    }
  }
  return best;
}

export type Intros = Record<string, Partial<Record<Locale, string[]>>>;

/** Fiches des personnages célèbres dans une langue, par slug. */
export function mapFamous(
  entities: readonly GraphEntity[],
  intros: Intros,
  contemporaries: readonly Contemporary[],
  locale: Locale,
): FamousData {
  const pick = <T>(values: Partial<Record<Locale, T>> | undefined) =>
    values && fallbacks(locale).find((l) => values[l]);
  const out: FamousData = {};
  for (const e of entities) {
    if (!e.famous) continue;
    const record: FamousRecord = {};
    if (locale !== "ar" && e.name.ar) record.ar = e.name.ar;
    const lang = pick(intros[e.wikidataId]);
    if (lang) {
      record.bio = intros[e.wikidataId]![lang];
      if (lang !== locale) record.lang = lang;
    }
    const works = (e.works ?? [])
      .map((w) => {
        const l = pick(w);
        return l && w[l];
      })
      .filter((w): w is string => !!w);
    if (works.length > 0) record.works = works;
    const life = lifeSpan(e);
    const con = life && contemporaryOf(life, contemporaries, e.wikidataId);
    if (con) record.con = [con.name[pick(con.name)!]!, con.born, con.died];
    out[e.slug] = record;
  }
  return out;
}
