/**
 * Lecture des entités Wikidata : noms localisés, alias, dates (année et précision), liens Wikipédia.
 */
import type { Localized } from "../../../src/db/schema";
import { LANGS, type Lang, type WbClaim, type WbEntity, type WbTime } from "./entities";

export type DatePrecision = "year" | "decade" | "century" | "circa";

export interface WikidataYear {
  year: number;
  precision: DatePrecision;
}

/** « circa » : qualificatif P1480 (circonstances) = Q5727902. */
const CIRCA = "Q5727902";

/**
 * Année d'une valeur temporelle Wikidata, telle que saisie (« +1040-01-01T00:00:00Z »,
 * « -0500-00-00T00:00:00Z ») : l'année julienne reste julienne, comme chez les historiens.
 * Précision Wikidata : 9 année, 8 décennie, 7 siècle et moins ; 10 et 11 (mois, jour) → année.
 */
export function parseTime(value: WbTime, circa = false): WikidataYear {
  const match = /^([+-])(\d+)-/.exec(value.time);
  if (!match) throw new Error(`Date Wikidata illisible : ${value.time}`);
  const year = (match[1] === "-" ? -1 : 1) * Number(match[2]);
  const precision: DatePrecision = circa
    ? "circa"
    : value.precision >= 9
      ? "year"
      : value.precision === 8
        ? "decade"
        : "century";
  return { year, precision };
}

/** Déclarations retenues : celles de rang préféré s'il y en a, sinon les normales (jamais les dépréciées). */
export function bestClaims(entity: WbEntity, property: string): WbClaim[] {
  const claims = (entity.claims?.[property] ?? []).filter(
    (c) => c.rank !== "deprecated" && c.mainsnak.snaktype === "value",
  );
  const preferred = claims.filter((c) => c.rank === "preferred");
  return preferred.length > 0 ? preferred : claims;
}

function isCirca(claim: WbClaim): boolean {
  return (claim.qualifiers?.P1480 ?? []).some(
    (q) => (q.datavalue?.value as { id?: string } | undefined)?.id === CIRCA,
  );
}

/** Toutes les années d'une propriété temporelle (pour signaler les divergences). */
export function yearsOf(entity: WbEntity, property: string): WikidataYear[] {
  return bestClaims(entity, property).map((c) =>
    parseTime(c.mainsnak.datavalue?.value as WbTime, isCirca(c)),
  );
}

/** Année retenue : la plus ancienne pour un début, la plus récente pour une fin. */
export function pickYear(
  entity: WbEntity,
  property: string,
  pick: "earliest" | "latest",
): WikidataYear | undefined {
  const years = yearsOf(entity, property);
  if (years.length === 0) return undefined;
  return years.reduce((a, b) =>
    (pick === "earliest" ? b.year < a.year : b.year > a.year) ? b : a,
  );
}

export function labels(entity: WbEntity): Localized {
  const out: Localized = {};
  for (const lang of LANGS) {
    // Nom multilingue (`mul`), en caractères latins : pour le français et l'anglais seulement.
    const value =
      entity.labels?.[lang]?.value ?? (lang === "ar" ? undefined : entity.labels?.mul?.value);
    if (value) out[lang] = value;
  }
  return out;
}

export function aliases(entity: WbEntity): string[] {
  return [...new Set(LANGS.flatMap((lang) => (entity.aliases?.[lang] ?? []).map((a) => a.value)))];
}

/** Titres des articles Wikipédia par langue (les résumés et révisions viennent de fetch-wikipedia). */
export function wikipediaTitles(entity: WbEntity): Partial<Record<Lang, string>> {
  const out: Partial<Record<Lang, string>> = {};
  for (const lang of LANGS) {
    const title = entity.sitelinks?.[`${lang}wiki`]?.title;
    if (title) out[lang] = title;
  }
  return out;
}
