/**
 * Fichiers Wikimedia Commons : vignette, page de description, licence et auteur (métadonnées
 * `extmetadata`), par lots de 50 fichiers, cache disque par fichier.
 */
import { createHash } from "node:crypto";
import type { Cache } from "../lib/cache";
import type { GetJson } from "../lib/http";

const API = "https://commons.wikimedia.org/w/api.php";
const BATCH = 50;
/** Largeur des vignettes servies par Commons (fiches et popups). */
export const THUMB_WIDTH = 800;

export interface CommonsFile {
  file: string;
  url: string;
  descriptionUrl: string;
  license: string;
  licenseUrl: string | null;
  author: string | null;
}

type Meta = Record<string, { value?: string } | undefined>;

interface QueryResponse {
  query?: {
    normalized?: { from: string; to: string }[];
    pages?: {
      title: string;
      missing?: boolean;
      imageinfo?: {
        url: string;
        thumburl?: string;
        descriptionurl: string;
        extmetadata?: Meta;
      }[];
    }[];
  };
  error?: { info: string };
}

export function commonsUrl(files: readonly string[]): string {
  const params = new URLSearchParams({
    action: "query",
    format: "json",
    formatversion: "2",
    maxlag: "5",
    prop: "imageinfo",
    iiprop: "url|extmetadata",
    iiurlwidth: String(THUMB_WIDTH),
    iiextmetadatafilter: "LicenseShortName|LicenseUrl|Artist|Credit",
    titles: files.map((f) => `File:${f}`).join("|"),
  });
  return `${API}?${params}`;
}

/** Texte d'un champ `extmetadata` : balises HTML retirées, entités courantes décodées. */
export function plainText(html: string | undefined): string | null {
  if (!html) return null;
  const text = html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
  return text || null;
}

/** Adresse sans paramètres de suivi (`?utm_source=…` ajouté par l'API). */
export function cleanUrl(url: string): string {
  const parsed = new URL(url);
  for (const name of [...parsed.searchParams.keys()])
    if (name.startsWith("utm_")) parsed.searchParams.delete(name);
  return parsed.toString();
}

const key = (file: string) => `file-${createHash("sha1").update(file).digest("hex").slice(0, 16)}`;

/** Informations des fichiers demandés (nom sans préfixe `File:`). Un fichier sans licence est omis. */
export async function fetchCommonsFiles(
  files: readonly string[],
  { getJson, cache, refresh = false }: { getJson: GetJson; cache: Cache; refresh?: boolean },
): Promise<Map<string, CommonsFile>> {
  const result = new Map<string, CommonsFile>();
  const toFetch: string[] = [];
  for (const file of new Set(files)) {
    const cached = refresh ? undefined : cache.read<CommonsFile | null>(key(file));
    if (cached === undefined) toFetch.push(file);
    else if (cached) result.set(file, cached);
  }
  for (let i = 0; i < toFetch.length; i += BATCH) {
    const batch = toFetch.slice(i, i + BATCH);
    const response = await getJson<QueryResponse>(commonsUrl(batch));
    if (!response.query) throw new Error(`Commons : ${response.error?.info ?? "réponse vide"}`);
    const normalized = new Map((response.query.normalized ?? []).map((n) => [n.from, n.to]));
    const pages = new Map((response.query.pages ?? []).map((p) => [p.title, p]));
    for (const file of batch) {
      const title = `File:${file}`;
      const info = pages.get(normalized.get(title) ?? title)?.imageinfo?.[0];
      const meta = info?.extmetadata ?? {};
      const license = plainText(meta.LicenseShortName?.value);
      const entry =
        info && license
          ? {
              file,
              url: cleanUrl(info.thumburl ?? info.url),
              descriptionUrl: info.descriptionurl,
              license,
              licenseUrl: meta.LicenseUrl?.value ?? null,
              author: plainText(meta.Artist?.value) ?? plainText(meta.Credit?.value),
            }
          : null;
      cache.write(key(file), entry);
      if (entry) result.set(file, entry);
    }
  }
  return result;
}

const CATEGORY_BATCH = 20;
const catKey = (file: string) =>
  `cats-${createHash("sha1").update(file).digest("hex").slice(0, 16)}`;

interface CategoriesResponse {
  query?: {
    normalized?: { from: string; to: string }[];
    pages?: { title: string; categories?: { title: string }[] }[];
  };
  error?: { info: string };
}

export function categoriesUrl(files: readonly string[]): string {
  const params = new URLSearchParams({
    action: "query",
    format: "json",
    formatversion: "2",
    maxlag: "5",
    prop: "categories",
    clshow: "!hidden",
    cllimit: "max",
    titles: files.map((f) => `File:${f}`).join("|"),
  });
  return `${API}?${params}`;
}

/** Catégories visibles de chaque fichier Commons (sans le préfixe `Category:`). */
export async function fetchCommonsCategories(
  files: readonly string[],
  { getJson, cache, refresh = false }: { getJson: GetJson; cache: Cache; refresh?: boolean },
): Promise<Map<string, string[]>> {
  const result = new Map<string, string[]>();
  const toFetch: string[] = [];
  for (const file of new Set(files)) {
    const cached = refresh ? undefined : cache.read<string[]>(catKey(file));
    if (cached === undefined) toFetch.push(file);
    else result.set(file, cached);
  }
  for (let i = 0; i < toFetch.length; i += CATEGORY_BATCH) {
    const batch = toFetch.slice(i, i + CATEGORY_BATCH);
    const response = await getJson<CategoriesResponse>(categoriesUrl(batch));
    if (!response.query) throw new Error(`Commons : ${response.error?.info ?? "réponse vide"}`);
    const normalized = new Map((response.query.normalized ?? []).map((n) => [n.from, n.to]));
    const pages = new Map((response.query.pages ?? []).map((p) => [p.title, p]));
    for (const file of batch) {
      const title = `File:${file}`;
      const categories = (pages.get(normalized.get(title) ?? title)?.categories ?? []).map((c) =>
        c.title.replace(/^Category:/, ""),
      );
      cache.write(catKey(file), categories);
      result.set(file, categories);
    }
  }
  return result;
}
