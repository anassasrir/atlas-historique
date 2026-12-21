/**
 * Illustrations des pages d'entités (plan 2026-12-13-atlas-illustrations) : portrait ou
 * calligraphie d'un personnage, illustration d'une bataille, photo d'une ville ou d'un monument.
 * Les images viennent de `data/build/wikipedia.json` (Commons, avec auteur et licence).
 *
 * Écartés : images masquées (`allowed: false`, décision 0005), noms de fichiers qui évoquent le
 * Prophète, cartes et drapeaux (une illustration de bataille est souvent une carte). Seule la
 * calligraphie peut être un dessin vectoriel (tughra, signature).
 */
import { isArtwork, NOT_ARTWORK, SACRED } from "../illustrations";
import { emblemThumb, shortCredit } from "./export";

/**
 * Largeur des vignettes (pixels). Wikimedia ne sert que des largeurs normalisées (120, 250, 330,
 * 500, 960…) : 500 pour le médaillon d'un personnage, 960 pour les bandeaux (batailles, lieux).
 */
export const IMAGE_WIDTH: Record<string, number> = { figure: 500, event: 960, place: 960 };

export interface ImageMedia {
  wikidataId: string;
  kind: string;
  url: string;
  author: string | null;
  license: string;
  sourceUrl?: string;
  allowed: boolean;
}

/** Image publiée : [vignette, auteur, licence, page Commons, type]. */
export type PageImage = [src: string, author: string, license: string, page: string, kind: string];

/** Types d'images acceptés par type d'entité, du préféré au moins bon. */
const PREFERRED: Record<string, readonly string[]> = {
  figure: ["portrait", "calligraphie"],
  event: ["illustration"],
  place: ["photo"],
};

const fileOf = (url: string) =>
  decodeURIComponent(url.split("/").pop() ?? "")
    .replace(/^File:/, "")
    .replace(/_/g, " ");

/**
 * L'image convient-elle à une page ? `png` : portrait PNG accepté, pour un personnage hors du monde
 * musulman (Moctezuma II). Ailleurs ce format reste exclu : il porte beaucoup de portraits
 * imaginés de Compagnons, que la décision 0005 écarte.
 */
export function acceptable(m: ImageMedia, png = false): boolean {
  if (!m.allowed) return false;
  const file = fileOf(m.sourceUrl ?? m.url);
  if (png && m.kind === "portrait" && /(?<!\.svg)\.png$/i.test(file))
    return !SACRED.test(file) && !NOT_ARTWORK.test(file);
  if (m.kind === "calligraphie") return !SACRED.test(file) && !NOT_ARTWORK.test(file);
  return isArtwork(file.replace(/^\d+px-/, "").replace(/\.(jpe?g|tiff?)\.\w+$/i, ".$1"));
}

/**
 * Image de chaque entité publiée, par slug : la meilleure image acceptable selon son type.
 * `entities` : entités du graphe (type, identifiant Wikidata, slug) ; `keep` : slugs publiés.
 */
export function mapImages(
  entities: readonly {
    kind: string;
    wikidataId: string;
    slug: string;
    spheres?: readonly string[];
  }[],
  media: readonly ImageMedia[],
  keep: ReadonlySet<string>,
): Record<string, PageImage> {
  const byId = new Map<string, ImageMedia[]>();
  for (const m of media) byId.set(m.wikidataId, [...(byId.get(m.wikidataId) ?? []), m]);
  const out: Record<string, PageImage> = {};
  for (const e of entities) {
    if (!keep.has(e.slug)) continue;
    const kinds = PREFERRED[e.kind];
    if (!kinds) continue;
    const png = !!e.spheres?.length && !e.spheres.includes("muslim");
    const candidates = (byId.get(e.wikidataId) ?? []).filter((m) => acceptable(m, png));
    const best = kinds.map((k) => candidates.find((m) => m.kind === k)).find(Boolean);
    if (!best) continue;
    out[e.slug] = [
      emblemThumb(best.url, IMAGE_WIDTH[e.kind]),
      shortCredit(best.author),
      best.license,
      best.sourceUrl ?? best.url,
      best.kind,
    ];
  }
  return out;
}
