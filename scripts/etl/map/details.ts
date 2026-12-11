/**
 * Détails des dynasties pour l'infobulle de la carte (étape 3.3), un fichier par langue
 * (`public/atlas/musulman/details.<langue>.json`), chargé à la demande : résumé court de
 * Wikipédia (CC BY-SA, avec le lien de l'article) et souverains datés.
 */
import type { Localized } from "../../../src/db/schema";
import type { PolityDetail } from "../../../src/lib/polity-details";

export const LOCALES = ["fr", "en", "ar"] as const;
export type Locale = (typeof LOCALES)[number];

/** Capitales nommées dans l'infobulle. */
export const CAPITALS_MAX = 3;

type Ruler = PolityDetail["rulers"][number];

/** Longueur maximale du résumé de l'infobulle (caractères). */
export const SUMMARY_MAX = 220;

interface DetailPolity {
  wikidataId: string;
  slug: string;
}

interface DetailText {
  wikidataId: string;
  summary: Localized;
  wikipedia: Partial<Record<Locale, { url: string }>>;
}

interface DetailGraph {
  entities: { wikidataId: string; name: Localized }[];
  relations: {
    subject: string;
    predicate: string;
    object: string;
    startYear: number | null;
    endYear: number | null;
  }[];
}

/** Premier paragraphe, sans les parenthèses (même imbriquées) ni les espaces superflus. */
export function firstParagraph(text: string): string {
  let flat = text.split("\n")[0]!;
  for (let previous = ""; previous !== flat;) {
    previous = flat;
    flat = flat.replace(/\s*[(（][^()（）]*[)）]/g, "");
  }
  return flat.replace(/\s+/g, " ").trim();
}

/**
 * Première phrase du résumé, sans les parenthèses (étymologies, transcriptions), coupée à `max`
 * caractères sur une fin de mot.
 */
export function shortSummary(text: string, max = SUMMARY_MAX): string {
  const flat = firstParagraph(text);
  const sentence = flat.match(/^.+?[.!?؟](?=\s|$)/)?.[0] ?? flat;
  if (sentence.length <= max) return sentence;
  const cut = sentence.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ") > 0 ? cut.lastIndexOf(" ") : cut.length).replace(/[\s,;:،؛]+$/, "")}…`;
}

export const fallbacks = (locale: Locale): Locale[] => [
  locale,
  ...(["en", "fr", "ar"] as const).filter((l) => l !== locale),
];

/** Détails de chaque dynastie dans une langue, avec repli sur une autre langue. */
export function mapDetails(
  polities: readonly DetailPolity[],
  texts: readonly DetailText[],
  graph: DetailGraph,
  locale: Locale,
): Record<string, PolityDetail> {
  const textOf = new Map(texts.map((t) => [t.wikidataId, t]));
  const nameOf = new Map(graph.entities.map((e) => [e.wikidataId, e.name]));
  const rulersOf = new Map<string, Ruler[]>();
  const capitalsOf = new Map<string, { name: string; from: number }[]>();
  const labelOf = (id: string) => {
    const name = nameOf.get(id);
    return (
      name &&
      fallbacks(locale)
        .map((l) => name[l])
        .find((n) => n)
    );
  };
  for (const r of graph.relations) {
    if (r.predicate === "capital_of") {
      const label = labelOf(r.subject);
      const list = capitalsOf.get(r.object) ?? [];
      if (label && !list.some((c) => c.name === label))
        list.push({ name: label, from: r.startYear ?? -Infinity });
      capitalsOf.set(r.object, list);
      continue;
    }
    if (r.predicate !== "rules" || r.startYear === null || r.endYear === null) continue;
    const label = labelOf(r.subject);
    if (!label) continue;
    const arabicName = nameOf.get(r.subject)?.ar;
    const list = rulersOf.get(r.object) ?? [];
    // Un même règne peut venir de plusieurs fonctions Wikidata (sultan, calife…).
    if (!list.some(([n, from, to]) => n === label && from === r.startYear && to === r.endYear)) {
      // Nom arabe en plus, sur les pages en français et en anglais (infobulle, maquette 02).
      const arabic = locale !== "ar" && arabicName !== label ? arabicName : undefined;
      list.push(arabic ? [label, r.startYear, r.endYear, arabic] : [label, r.startYear, r.endYear]);
    }
    rulersOf.set(r.object, list);
  }
  const out: Record<string, PolityDetail> = {};
  for (const p of polities) {
    const text = textOf.get(p.wikidataId);
    const lang = fallbacks(locale).find((l) => text?.summary[l]);
    const rulers = (rulersOf.get(p.wikidataId) ?? []).sort((a, b) => a[1] - b[1] || a[2] - b[2]);
    out[p.slug] = {
      ...(lang && text
        ? {
            summary: shortSummary(text.summary[lang]!),
            ...(lang !== locale ? { lang } : {}),
            ...(text.wikipedia[lang] ? { url: text.wikipedia[lang]!.url } : {}),
          }
        : {}),
      rulers,
      ...(capitalsOf.has(p.wikidataId)
        ? {
            capitals: capitalsOf
              .get(p.wikidataId)!
              .sort((a, b) => a.from - b.from)
              .slice(0, CAPITALS_MAX)
              .map((c) => c.name),
          }
        : {}),
    };
  }
  return out;
}
