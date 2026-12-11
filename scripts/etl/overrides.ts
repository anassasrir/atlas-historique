/**
 * Corrections éditoriales relues à la main (data/curated/overrides.yaml) :
 * - `no_figurative_images` : personnes et scènes dont les images figuratives sont masquées
 *   (décision 0005) ;
 * - `dates` : dates de dynasties corrigées, avec leur source ; la valeur de Wikidata devient une
 *   variante dans `disputes` ;
 * - `names` : noms officiels FR/EN/AR (États contemporains : « République islamique d'Iran »
 *   plutôt que le libellé court « Iran » de Wikidata), avec leur source.
 */
import { parse } from "yaml";

/** `scene` : événement dont l'illustration représente une personne des autres groupes. */
export const GROUPS = ["prophete", "compagnon", "ahl-al-bayt", "scene"] as const;
export const DATE_FIELDS = ["start_year", "end_year"] as const;
export type DateField = (typeof DATE_FIELDS)[number];

export interface DateOverride {
  wikidataId: string;
  field: DateField;
  value: number;
  /** Slug d'un ouvrage de data/curated/sources.yaml. */
  source: string;
  note: string;
}

export interface NameOverride {
  wikidataId: string;
  name: { fr: string; en: string; ar: string };
  /** Slug d'un ouvrage de data/curated/sources.yaml. */
  source: string;
}

export interface Overrides {
  /** Identifiants Wikidata des personnes et scènes dont les images figuratives sont masquées. */
  noFigurative: Set<string>;
  dates: DateOverride[];
  names: NameOverride[];
}

type Entry = Record<string, unknown>;

function list(data: Entry, key: string): Entry[] {
  const value = data[key] ?? [];
  if (!Array.isArray(value)) throw new Error(`overrides.yaml : ${key} doit être une liste`);
  return value as Entry[];
}

function wikidataId(entry: Entry, where: string): string {
  const id = String(entry?.wikidata_id ?? "");
  if (!/^Q\d+$/.test(id)) throw new Error(`${where} : identifiant « ${id} »`);
  return id;
}

export function readOverrides(text: string): Overrides {
  const data = (parse(text) ?? {}) as Entry;

  const noFigurative = new Set<string>();
  list(data, "no_figurative_images").forEach((entry, index) => {
    const where = `overrides.yaml, no_figurative_images[${index}]`;
    const id = wikidataId(entry, where);
    if (!GROUPS.includes(entry.group as (typeof GROUPS)[number]))
      throw new Error(
        `${where} : groupe « ${String(entry.group)} » (attendu : ${GROUPS.join(", ")})`,
      );
    if (noFigurative.has(id)) throw new Error(`${where} : ${id} en double`);
    noFigurative.add(id);
  });

  const seen = new Set<string>();
  const dates = list(data, "dates").map((entry, index): DateOverride => {
    const where = `overrides.yaml, dates[${index}]`;
    const id = wikidataId(entry, where);
    const field = entry.field as DateField;
    if (!DATE_FIELDS.includes(field)) throw new Error(`${where} : champ « ${String(field)} »`);
    if (!Number.isInteger(entry.value))
      throw new Error(`${where} : année « ${String(entry.value)} »`);
    if (typeof entry.source !== "string" || !entry.source)
      throw new Error(`${where} : source manquante`);
    if (seen.has(`${id}|${field}`)) throw new Error(`${where} : ${id} ${field} en double`);
    seen.add(`${id}|${field}`);
    return {
      wikidataId: id,
      field,
      value: entry.value as number,
      source: entry.source,
      note: typeof entry.note === "string" ? entry.note : "",
    };
  });

  const named = new Set<string>();
  const names = list(data, "names").map((entry, index): NameOverride => {
    const where = `overrides.yaml, names[${index}]`;
    const id = wikidataId(entry, where);
    const [fr, en, ar] = (["fr", "en", "ar"] as const).map((lang) => {
      const value = entry[lang];
      if (typeof value !== "string" || !value.trim())
        throw new Error(`${where} : nom ${lang} manquant`);
      return value.trim();
    });
    if (typeof entry.source !== "string" || !entry.source)
      throw new Error(`${where} : source manquante`);
    if (named.has(id)) throw new Error(`${where} : ${id} en double`);
    named.add(id);
    return { wikidataId: id, name: { fr: fr!, en: en!, ar: ar! }, source: entry.source };
  });

  return { noFigurative, dates, names };
}
