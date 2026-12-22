/**
 * Sphères religieuses des atlas religieux (plan 2026-12-22, v1.8.0) : un État est dans l'atlas
 * d'une religion quand c'est sa religion d'État ou officielle d'après Wikidata, corrigée à la
 * main.
 *
 * - `data/curated/religions.csv` range chaque religion citée par Wikidata dans une famille :
 *   christian, jewish, hindu, buddhist ; muslim (atlas du monde musulman, déjà géographique) ;
 *   neutral (État séculier, athéisme d'État), ignorée. Une religion absente du fichier compte
 *   comme une famille à part (paganisme, tengrisme, confucianisme…).
 * - Règle : religion officielle (P3075), sinon religion (P140). Wikidata y cite souvent les
 *   minorités (juifs et chrétiens des Hafsides) : l'État n'entre dans un atlas religieux que si
 *   toutes ses religions citées sont de la même famille.
 * - `data/curated/polity-religions.csv` ajoute ou retire une famille à un État, avec une note ;
 *   `from` donne l'année de conversion : l'État n'apparaît dans l'atlas de cette religion qu'à
 *   partir d'elle (Empire romain en 380) ; `to`, la dernière année (Himyar juif jusqu'en 525).
 */
import { RELIGIONS, type Religion } from "../../src/atlases/config";
import { parseCsv } from "./lib/csv";
import type { WbEntity } from "./wikidata/entities";

export type Family = Religion | "muslim" | "neutral";
const FAMILIES: readonly string[] = [...RELIGIONS, "muslim", "neutral"];

/** Lit religions.csv : identifiant de religion → famille. */
export function readReligionFamilies(csv: string): Map<string, Family> {
  const families = new Map<string, Family>();
  parseCsv(csv).forEach((row, index) => {
    const line = index + 2;
    const id = row.religion_qid ?? "";
    const family = row.family ?? "";
    if (!/^Q\d+$/.test(id)) throw new Error(`religions.csv ligne ${line} : identifiant « ${id} »`);
    if (!FAMILIES.includes(family))
      throw new Error(`religions.csv ligne ${line} : famille « ${family} »`);
    if (families.has(id)) throw new Error(`religions.csv ligne ${line} : ${id} en double`);
    families.set(id, family as Family);
  });
  return families;
}

export interface ReligionOverride {
  slug: string;
  religion: Religion;
  action: "add" | "remove";
  /** Année de conversion (ajout seulement) ; absente : toute la durée de l'État. */
  from?: number;
  /** Dernière année dans l'atlas de cette religion (ajout seulement). */
  to?: number;
  note: string;
}

/** Lit polity-religions.csv : ajouts et retraits faits à la main, note obligatoire. */
export function readReligionOverrides(csv: string): ReligionOverride[] {
  return parseCsv(csv).map((row, index) => {
    const line = index + 2;
    const religion = row.religion ?? "";
    const action = row.action ?? "";
    if (!(RELIGIONS as readonly string[]).includes(religion))
      throw new Error(`polity-religions.csv ligne ${line} : religion « ${religion} »`);
    if (action !== "add" && action !== "remove")
      throw new Error(`polity-religions.csv ligne ${line} : action « ${action} »`);
    if (!row.note) throw new Error(`polity-religions.csv ligne ${line} : note manquante`);
    const year = (text: string | undefined) => {
      if (!text) return undefined;
      const value = Number(text);
      if (!Number.isInteger(value) || action !== "add")
        throw new Error(`polity-religions.csv ligne ${line} : année « ${text} »`);
      return value;
    };
    const from = year(row.from);
    const to = year(row.to);
    if (from !== undefined && to !== undefined && to < from)
      throw new Error(`polity-religions.csv ligne ${line} : fin avant le début`);
    return {
      slug: row.slug ?? "",
      religion: religion as Religion,
      action,
      ...(from !== undefined ? { from } : {}),
      ...(to !== undefined ? { to } : {}),
      note: row.note,
    };
  });
}

const ids = (entity: WbEntity, property: string) =>
  (entity.claims?.[property] ?? []).flatMap((c) => {
    if (c.rank === "deprecated") return [];
    const value = c.mainsnak?.datavalue?.value as { id?: string } | undefined;
    return value?.id ? [value.id] : [];
  });

/** Religion d'un État d'après Wikidata, si toutes ses religions citées sont d'une même famille. */
export function stateReligion(
  entity: WbEntity,
  families: ReadonlyMap<string, Family>,
): Religion | null {
  const official = ids(entity, "P3075");
  const cited = official.length > 0 ? official : ids(entity, "P140");
  const found = new Set(
    cited.map((id) => families.get(id) ?? `autre:${id}`).filter((f) => f !== "neutral"),
  );
  if (found.size !== 1) return null;
  const [family] = found;
  return (RELIGIONS as readonly string[]).includes(family!) ? (family as Religion) : null;
}

/** Religion d'un lieu (monument) d'après Wikidata (P140) : première religion reconnue. */
export function placeReligions(
  entity: WbEntity,
  families: ReadonlyMap<string, Family>,
): Religion[] {
  const found = ids(entity, "P140").map((id) => families.get(id));
  return [...new Set(found)].filter((f): f is Religion =>
    (RELIGIONS as readonly string[]).includes(f ?? ""),
  );
}

/**
 * Sphères religieuses ajoutées aux États : Wikidata, puis corrections. Une correction visant un
 * État absent est une erreur. Années de début et de fin dans `religionSince` et `religionUntil`.
 */
export function applyReligions<
  P extends {
    slug: string;
    wikidataId: string;
    spheres: string[];
    religionSince?: Partial<Record<Religion, number>>;
    religionUntil?: Partial<Record<Religion, number>>;
  },
>(
  polities: readonly P[],
  entities: ReadonlyMap<string, WbEntity>,
  families: ReadonlyMap<string, Family>,
  overrides: readonly ReligionOverride[],
): P[] {
  const bySlug = new Map(polities.map((p) => [p.slug, p]));
  for (const o of overrides)
    if (!bySlug.has(o.slug)) throw new Error(`polity-religions.csv : ${o.slug} absent du registre`);
  return polities.map((p) => {
    const entity = entities.get(p.wikidataId);
    const religions = new Set<string>();
    const found = entity ? stateReligion(entity, families) : null;
    if (found) religions.add(found);
    const since: Partial<Record<Religion, number>> = {};
    const until: Partial<Record<Religion, number>> = {};
    for (const o of overrides.filter((x) => x.slug === p.slug))
      if (o.action === "add") {
        religions.add(o.religion);
        if (o.from !== undefined) since[o.religion] = o.from;
        if (o.to !== undefined) until[o.religion] = o.to;
      } else religions.delete(o.religion);
    if (religions.size === 0) return p;
    return {
      ...p,
      spheres: [...new Set([...p.spheres, ...religions])],
      ...(Object.keys(since).length > 0 ? { religionSince: since } : {}),
      ...(Object.keys(until).length > 0 ? { religionUntil: until } : {}),
    };
  });
}
