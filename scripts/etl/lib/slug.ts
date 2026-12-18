/**
 * Slugs d'URL des entités découvertes (souverains, batailles, lieux) : depuis le nom français,
 * sinon anglais, sinon l'identifiant. Uniques par type : en cas de doublon, on ajoute l'année,
 * puis l'identifiant Wikidata. Le résultat ne dépend que des données (rejouable).
 */
export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/['’]/g, "-")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}

export interface SlugInput {
  wikidataId: string;
  name: { fr?: string; en?: string };
  year: number | null;
}

/**
 * Slugs uniques pour une liste d'entités d'un même type, déjà pris compris (`taken`).
 * `locked` (identifiant Wikidata → slug) : slugs déjà publiés, gardés tels quels et réservés,
 * pour que l'ajout d'une entité ne change jamais l'adresse d'une page existante.
 */
export function assignSlugs(
  items: readonly SlugInput[],
  taken: Iterable<string> = [],
  locked: ReadonlyMap<string, string> = new Map(),
): Map<string, string> {
  const used = new Set([...taken, ...locked.values()]);
  const result = new Map<string, string>();
  for (const item of items) {
    const slug = locked.get(item.wikidataId);
    if (slug) result.set(item.wikidataId, slug);
  }
  const sorted = items
    .filter((item) => !result.has(item.wikidataId))
    .sort((a, b) => Number(a.wikidataId.slice(1)) - Number(b.wikidataId.slice(1)));
  for (const item of sorted) {
    const base = slugify(item.name.fr ?? item.name.en ?? "") || item.wikidataId.toLowerCase();
    const candidates = [
      base,
      item.year !== null ? `${base}-${item.year}` : null,
      `${base}-${item.wikidataId.toLowerCase()}`,
    ];
    const slug = candidates.find((c): c is string => c !== null && !used.has(c))!;
    used.add(slug);
    result.set(item.wikidataId, slug);
  }
  return result;
}

/** Entrée du fichier des slugs publiés (`data/curated/entity-slugs.csv`). */
export type SlugKind = "figure" | "event" | "place";

/**
 * Slugs publiés, par type d'entité : `kind,wikidata_id,slug`. Refuse un type inconnu, un
 * identifiant invalide, un slug mal formé ou en double pour un même type.
 */
export function readSlugLock(csv: string): Map<SlugKind, Map<string, string>> {
  const out = new Map<SlugKind, Map<string, string>>();
  const seen = new Set<string>();
  for (const [i, line] of csv.trim().split(/\r?\n/).slice(1).entries()) {
    const [kind, id, slug] = line.split(",");
    const where = `entity-slugs.csv, ligne ${i + 2}`;
    if (kind !== "figure" && kind !== "event" && kind !== "place")
      throw new Error(`${where} : type « ${kind} » inconnu`);
    if (!/^Q\d+$/.test(id ?? "")) throw new Error(`${where} : identifiant « ${id} » invalide`);
    if (!slug || slugify(slug) !== slug) throw new Error(`${where} : slug « ${slug} » invalide`);
    if (seen.has(`${kind}|${slug}`)) throw new Error(`${where} : slug ${slug} en double`);
    seen.add(`${kind}|${slug}`);
    const map = out.get(kind) ?? new Map<string, string>();
    map.set(id!, slug);
    out.set(kind, map);
  }
  return out;
}
