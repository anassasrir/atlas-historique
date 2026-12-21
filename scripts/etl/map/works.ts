/** Œuvres publiées par pays (`works.<langue>.json`), avec le lien vers la fiche de l'auteur. */
import type { Localized } from "../../../src/db/schema";
import { WORK_KINDS, type Work } from "../../../src/lib/works";
import type { CommonsFile } from "../wikipedia/commons";
import type { WorkRecord } from "../works";
import { fallbacks, type Locale } from "./details";
import { emblemThumb, shortCredit } from "./export";
import { ARABIC_SCRIPT } from "./one-language";

/** Vignette d'une œuvre (largeur normalisée de Wikimedia). */
export const WORK_THUMB = 250;

/**
 * Vignette d'un fichier Commons. Une petite image vient de l'API sans vignette, et Wikimedia limite
 * les demandes de fichiers d'origine (erreur 429) : son adresse de vignette est alors construite.
 */
export function workThumb(url: string): string {
  const original = /^(https:\/\/upload\.wikimedia\.org\/wikipedia\/commons)\/(\w\/\w\w)\/([^/]+)$/;
  return emblemThumb(url, WORK_THUMB).replace(original, `$1/thumb/$2/$3/${WORK_THUMB}px-$3`);
}

export type BuiltWork = Omit<WorkRecord, "image"> & { image: CommonsFile | null };

const upperFirst = (text: string) => text.charAt(0).toLocaleUpperCase() + text.slice(1);

/** Titre dans la langue de la page, sinon dans une autre ; jamais d'arabe hors de la page arabe. */
function text(name: Localized, locale: Locale): string | undefined {
  return fallbacks(locale)
    .map((l) => name[l])
    .find((n) => n && (locale === "ar" || !ARABIC_SCRIPT.test(n)));
}

/**
 * `figures` : personnages qui ont une page dans l'atlas (identifiant Wikidata → adresse). Les œuvres
 * sont triées par type, puis par année ; celles sans année (genres, danses) d'abord.
 */
export function mapWorks(
  works: readonly BuiltWork[],
  polities: ReadonlySet<string>,
  figures: ReadonlyMap<string, string>,
  locale: Locale,
): Record<string, Work[]> {
  const out: Record<string, Work[]> = {};
  const sorted = [...works].sort(
    (a, b) =>
      WORK_KINDS.indexOf(a.kind) - WORK_KINDS.indexOf(b.kind) ||
      (a.year ?? -Infinity) - (b.year ?? -Infinity) ||
      b.languages - a.languages,
  );
  for (const w of sorted) {
    const name = text(w.name, locale);
    if (!polities.has(w.polity) || !name) continue;
    const lang = fallbacks(locale).find((l) => w.wikipedia[l]);
    (out[w.polity] ??= []).push({
      id: w.wikidataId,
      kind: w.kind,
      name: upperFirst(name),
      ...(w.year === null ? {} : { year: w.year }),
      authors: w.authors.flatMap((a) => {
        const author = text(a.name, locale);
        const figure = figures.get(a.wikidataId);
        return author ? [{ name: author, ...(figure ? { figure } : {}) }] : [];
      }),
      ...(w.prize ? { prize: w.prize } : {}),
      ...(w.unesco ? { unesco: true as const } : {}),
      languages: w.languages,
      ...(lang
        ? {
            url: `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(w.wikipedia[lang]!.replace(/ /g, "_"))}`,
          }
        : {}),
      ...(w.image
        ? {
            image: [
              workThumb(w.image.url),
              shortCredit(w.image.author),
              w.image.license,
              w.image.descriptionUrl,
            ] satisfies Work["image"],
          }
        : {}),
    });
  }
  return out;
}

/** Marque les pays qui ont une rubrique « Culture », pour le lien de la fiche sur la carte. */
export function markCulture<T extends object>(
  panels: Record<string, T>,
  works: readonly BuiltWork[],
): Record<string, T & { culture?: true }> {
  const countries = new Set(works.map((w) => w.polity));
  return Object.fromEntries(
    Object.entries(panels).map(([slug, panel]) => [
      slug,
      countries.has(slug) ? { ...panel, culture: true as const } : panel,
    ]),
  );
}
