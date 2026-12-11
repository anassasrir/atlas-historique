export type Lang = "fr" | "en" | "ar";

/** Avant cette année, les drapeaux et armoiries de Commons sont souvent des reconstitutions. */
export const RECONSTRUCTED_BEFORE = 1800;

/** Page Commons d'un fichier, d'après l'adresse de son image ou de sa vignette. */
export function commonsFilePage(src: string): string | null {
  const match = /\/wikipedia\/commons\/(?:thumb\/)?[0-9a-f]\/[0-9a-f]{2}\/([^/]+)/.exec(src);
  return match ? `https://commons.wikimedia.org/wiki/File:${match[1]}` : null;
}

interface Media {
  author: string;
  license: string;
  page: string | null;
}

export interface PolityCredit {
  slug: string;
  name: string;
  start: number | null;
  end: number | null;
  text?: { url: string; lang: Lang };
  image?: Media;
  emblem?: Media & { reconstructed: boolean };
}

type Polities = Record<
  string,
  {
    name: Partial<Record<Lang, string>>;
    start: number | null;
    end: number | null;
    emblem?: { src: string; author: string; license: string };
  }
>;
type Details = Record<string, { url?: string; lang?: Lang }>;
type Panels = Record<string, { image?: { author: string; license: string; page: string } }>;

/**
 * Crédits de chaque dynastie d'un atlas (page des sources) : article Wikipédia du résumé,
 * illustration et emblème de Commons. Les fiches et l'infobulle n'affichent pas ces mentions.
 */
export function atlasCredits(
  polities: Polities,
  details: Details,
  panels: Panels,
  locale: Lang,
): PolityCredit[] {
  return Object.entries(polities)
    .map(([slug, p]) => {
      const detail = details[slug];
      const image = panels[slug]?.image;
      const credit: PolityCredit = {
        slug,
        name: p.name[locale] || p.name.en || p.name.fr || slug,
        start: p.start,
        end: p.end,
      };
      if (detail?.url) credit.text = { url: detail.url, lang: detail.lang ?? locale };
      if (image) credit.image = { author: image.author, license: image.license, page: image.page };
      if (p.emblem)
        credit.emblem = {
          author: p.emblem.author,
          license: p.emblem.license,
          page: commonsFilePage(p.emblem.src),
          reconstructed: (p.start ?? RECONSTRUCTED_BEFORE) < RECONSTRUCTED_BEFORE,
        };
      return credit;
    })
    .sort((a, b) => (a.start ?? Infinity) - (b.start ?? Infinity) || a.name.localeCompare(b.name));
}
