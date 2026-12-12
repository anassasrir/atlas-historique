/**
 * Ouvrages et jeux de données de référence (data/curated/sources.yaml), saisis à la main :
 * aucune référence n'est générée par le pipeline.
 */
import { parse } from "yaml";
import type { Localized } from "../../src/db/schema";

export const SOURCE_KINDS = [
  "chronique_primaire",
  "etude_moderne",
  "encyclopedie",
  "jeu_de_donnees",
] as const;

export interface Source {
  slug: string;
  kind: (typeof SOURCE_KINDS)[number];
  author: string | null;
  title: Localized;
  originalDate: string | null;
  edition: string | null;
  isbn: string | null;
  url: string | null;
  license: string | null;
}

/** Référence courte d'un ouvrage : « auteur, titre, date ». */
export function sourceLabel(source: Source, locale: "fr" | "en" | "ar"): string {
  const title = source.title[locale] ?? source.title.en ?? source.title.fr ?? source.title.ar;
  return [source.author, title, source.originalDate].filter(Boolean).join(", ");
}

const text = (value: unknown) => (value === undefined || value === null ? null : String(value));

export function readSources(yaml: string): Source[] {
  const data = parse(yaml) ?? [];
  if (!Array.isArray(data)) throw new Error("sources.yaml : une liste est attendue");
  const slugs = new Set<string>();
  return data.map((entry: Record<string, unknown>, index): Source => {
    const where = `sources.yaml[${index}]`;
    const slug = String(entry?.slug ?? "");
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) throw new Error(`${where} : slug « ${slug} »`);
    if (slugs.has(slug)) throw new Error(`${where} : slug ${slug} en double`);
    slugs.add(slug);
    if (!SOURCE_KINDS.includes(entry.kind as Source["kind"]))
      throw new Error(`${where} : type « ${String(entry.kind)} »`);
    const title = (entry.title ?? {}) as Localized;
    if (!title.fr && !title.en && !title.ar) throw new Error(`${where} : titre manquant`);
    return {
      slug,
      kind: entry.kind as Source["kind"],
      author: text(entry.author),
      title,
      originalDate: text(entry.original_date),
      edition: text(entry.edition),
      isbn: text(entry.isbn),
      url: text(entry.url),
      license: text(entry.license),
    };
  });
}
