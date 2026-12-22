/**
 * Dynasties : liste de départ éditoriale (data/curated/polities.csv) et fiche construite depuis
 * Wikidata (data/build/polities.json, entrée du seed).
 */
import { RELIGIONS, type Religion, type Sphere } from "../../src/atlases/config";
import type { Localized } from "../../src/db/schema";
import { searchText } from "../../src/lib/normalize";
import { parseCsv } from "./lib/csv";
import type { DateOverride, NameOverride } from "./overrides";
import type { Lang, WbEntity } from "./wikidata/entities";
import {
  aliases,
  labels,
  pickYear,
  wikipediaTitles,
  yearsOf,
  type DatePrecision,
} from "./wikidata/parse";

/** Sphères régionales, et religieuses pour un lieu de culte saisi à la main (monuments.csv). */
const SPHERES: readonly Sphere[] = [
  "muslim",
  "european",
  "asian",
  "americas",
  "african",
  ...RELIGIONS,
];

/** Sphères séparées par « ; » : une au moins, toutes connues. `where` situe l'erreur. */
export function readSpheres(text: unknown, where: string): Sphere[] {
  const spheres = String(text ?? "")
    .split(";")
    .filter(Boolean) as Sphere[];
  if (spheres.length === 0 || !spheres.every((s) => SPHERES.includes(s)))
    throw new Error(`${where} : sphères « ${String(text)} »`);
  return spheres;
}

export interface CuratedPolity {
  wikidataId: string;
  slug: string;
  subtype: string;
  spheres: Sphere[];
}

export interface Polity extends CuratedPolity {
  name: Localized;
  altNames: string[];
  startYear: number | null;
  startPrecision: DatePrecision;
  endYear: number | null;
  endPrecision: DatePrecision;
  /** Années divergentes dans Wikidata, à verser dans `disputes` (2.5). */
  variants: { startYears: number[]; endYears: number[] };
  wikipediaTitles: Partial<Record<Lang, string>>;
  searchText: string;
  /** Année de conversion à une religion (polity-religions.csv) : début dans son atlas. */
  religionSince?: Partial<Record<Religion, number>>;
  /** Dernière année dans l'atlas d'une religion (polity-religions.csv). */
  religionUntil?: Partial<Record<Religion, number>>;
  /** Dates corrigées par overrides.yaml, avec la valeur de Wikidata remplacée. */
  overrides?: (Omit<DateOverride, "wikidataId"> & { wikidataValue: number | null })[];
}

/** Lit et valide polities.csv : identifiants et slugs uniques et bien formés, sphères connues. */
export function readCuratedPolities(csv: string): CuratedPolity[] {
  const rows = parseCsv(csv);
  const ids = new Set<string>();
  const slugs = new Set<string>();
  return rows.map((row, index) => {
    const line = index + 2;
    const wikidataId = row.wikidata_id ?? "";
    const slug = row.slug ?? "";
    if (!/^Q\d+$/.test(wikidataId))
      throw new Error(`polities.csv ligne ${line} : identifiant « ${wikidataId} »`);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug))
      throw new Error(`polities.csv ligne ${line} : slug « ${slug} »`);
    if (ids.has(wikidataId))
      throw new Error(`polities.csv ligne ${line} : ${wikidataId} en double`);
    if (slugs.has(slug)) throw new Error(`polities.csv ligne ${line} : slug ${slug} en double`);
    ids.add(wikidataId);
    slugs.add(slug);
    const spheres = readSpheres(row.spheres, `polities.csv ligne ${line}`);
    return { wikidataId, slug, subtype: row.subtype ?? "", spheres };
  });
}

/** Fiche d'une dynastie : liste éditoriale + Wikidata (P571 fondation, P576 dissolution). */
export function buildPolity(curated: CuratedPolity, entity: WbEntity): Polity {
  const name = labels(entity);
  const altNames = aliases(entity);
  const start = pickYear(entity, "P571", "earliest");
  const end = pickYear(entity, "P576", "latest");
  const distinct = (years: { year: number }[]) => [...new Set(years.map((y) => y.year))];
  const startYears = distinct(yearsOf(entity, "P571"));
  const endYears = distinct(yearsOf(entity, "P576"));
  return {
    ...curated,
    name,
    altNames,
    startYear: start?.year ?? null,
    startPrecision: start?.precision ?? "year",
    endYear: end?.year ?? null,
    endPrecision: end?.precision ?? "year",
    variants: {
      startYears: startYears.length > 1 ? startYears : [],
      endYears: endYears.length > 1 ? endYears : [],
    },
    wikipediaTitles: wikipediaTitles(entity),
    searchText: searchText([name.fr, name.en, name.ar, ...altNames]),
  };
}

/**
 * Applique les dates corrigées d'overrides.yaml. Chaque correction garde la valeur de Wikidata
 * (versée ensuite dans `disputes`). Une correction visant une dynastie absente ou citant une
 * source inconnue est une erreur.
 */
export function applyDateOverrides(
  polities: readonly Polity[],
  dates: readonly DateOverride[],
  sourceSlugs: ReadonlySet<string>,
): Polity[] {
  const byId = new Map(polities.map((p) => [p.wikidataId, { ...p }]));
  for (const override of dates) {
    const polity = byId.get(override.wikidataId);
    if (!polity) throw new Error(`overrides.yaml : ${override.wikidataId} absent de polities.csv`);
    if (!sourceSlugs.has(override.source))
      throw new Error(`overrides.yaml : source « ${override.source} » absente de sources.yaml`);
    const key = override.field === "start_year" ? "startYear" : "endYear";
    const precision = override.field === "start_year" ? "startPrecision" : "endPrecision";
    polity.overrides = [
      ...(polity.overrides ?? []),
      {
        field: override.field,
        value: override.value,
        source: override.source,
        note: override.note,
        wikidataValue: polity[key],
      },
    ];
    polity[key] = override.value;
    polity[precision] = "year";
  }
  return polities.map((p) => byId.get(p.wikidataId)!);
}

/**
 * Applique les noms officiels d'overrides.yaml. Le libellé Wikidata remplacé reste un autre nom
 * (recherche). Un nom visant une dynastie absente ou citant une source inconnue est une erreur.
 */
export function applyNameOverrides(
  polities: readonly Polity[],
  names: readonly NameOverride[],
  sourceSlugs: ReadonlySet<string>,
): Polity[] {
  const byId = new Map(names.map((n) => [n.wikidataId, n]));
  const ids = new Set(polities.map((p) => p.wikidataId));
  for (const n of names) {
    if (!ids.has(n.wikidataId))
      throw new Error(`overrides.yaml : ${n.wikidataId} absent de polities.csv`);
    if (!sourceSlugs.has(n.source))
      throw new Error(`overrides.yaml : source « ${n.source} » absente de sources.yaml`);
  }
  return polities.map((p) => {
    const override = byId.get(p.wikidataId);
    if (!override) return p;
    const previous = [p.name.fr, p.name.en, p.name.ar].filter((v): v is string => Boolean(v));
    const altNames = [...new Set([...p.altNames, ...previous])].filter(
      (v) => !Object.values(override.name).includes(v),
    );
    const name = override.name;
    return {
      ...p,
      name,
      altNames,
      searchText: searchText([name.fr, name.en, name.ar, ...altNames]),
    };
  });
}
