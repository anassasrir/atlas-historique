/**
 * Illustration des dynasties (panneau de la carte, étape 3.6b) : une œuvre ou une vue d'époque
 * plutôt qu'une carte, qui doublerait la carte de l'atlas.
 *
 * Ordre des candidats : choix à la main (`data/curated/polity-images.csv`), image Wikidata (P18),
 * puis image de tête des articles Wikipédia (en, fr, ar). Un candidat automatique est écarté s'il
 * ressemble à une carte, un drapeau ou un blason (nom du fichier, ou format PNG, SVG ou GIF, celui
 * des cartes et schémas), ou s'il peut représenter le Prophète (décision 0005 : par prudence, tout
 * nom de fichier qui le mentionne). Les catégories Commons du fichier complètent le tri : cartes
 * (« Maps of… »), jeux vidéo, drapeaux, représentations du Prophète. Le choix à la main n'est pas
 * filtré.
 */
import { parseCsv } from "./lib/csv";

/** Cartes, drapeaux, blasons : déjà sur la carte ou dans l'emblème. */
export const NOT_ARTWORK =
  /\b(maps?|carte|karte|mapa|mappa|location|locator|territor(y|ies|ial)?|extent|expansion|flag|drapeau|bandera|coat of arms|blason|wappen|emblem|orthographic)\b|خريطة|خارطة/i;
/** Décision 0005 : aucune représentation figurative des prophètes. */
export const SACRED =
  /mu?hamm?[ae]d|moh?amm?[ae]d|mahomet|prophet|proph[eè]te|nabi\b|النبي|رسول|محمد|mi['’]?raj|isra\b/i;
/** Formats des photographies et des reproductions d'œuvres. */
const PHOTO = /\.(jpe?g|tiff?)$/i;

/** Catégories Commons exclues : cartes, jeux, drapeaux, représentations du Prophète. */
const BAD_CATEGORY =
  /\bmaps?\b|\bcartes?\b|location map|video games?|europa universalis|fictional|\bflags?\b|coats? of arms|depictions of muhammad|muhammad in (art|islamic art)|mi['’]?raj/i;

/** Le fichier convient-il comme illustration automatique (nom, puis catégories si connues) ? */
export const isArtwork = (file: string, categories: readonly string[] = []) =>
  PHOTO.test(file) &&
  !NOT_ARTWORK.test(file) &&
  !SACRED.test(file) &&
  !categories.some((c) => BAD_CATEGORY.test(c));

/** Choix à la main : slug → fichier Commons. */
export function readPolityImages(text: string): Map<string, string> {
  const rows = parseCsv(text);
  const out = new Map<string, string>();
  for (const [i, row] of rows.entries()) {
    const slug = row.slug?.trim();
    const file = row.file?.trim().replace(/^File:/, "");
    if (!slug || !file) throw new Error(`polity-images.csv, ligne ${i + 2} : slug et file requis`);
    if (out.has(slug)) throw new Error(`polity-images.csv : ${slug} en double`);
    out.set(slug, file);
  }
  return out;
}

/** Première illustration acceptable parmi les candidats, ou `undefined`. */
export function pickIllustration(
  curated: string | undefined,
  candidates: readonly (string | undefined)[],
  exclude: ReadonlySet<string> = new Set(),
  categories: ReadonlyMap<string, readonly string[]> = new Map(),
): string | undefined {
  if (curated) return curated;
  return candidates.find(
    (f): f is string => !!f && !exclude.has(f) && isArtwork(f, categories.get(f)),
  );
}
