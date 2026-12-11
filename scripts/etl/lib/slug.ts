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

/** Slugs uniques pour une liste d'entités d'un même type, déjà pris compris (`taken`). */
export function assignSlugs(
  items: readonly SlugInput[],
  taken: Iterable<string> = [],
): Map<string, string> {
  const used = new Set(taken);
  const result = new Map<string, string>();
  const sorted = [...items].sort(
    (a, b) => Number(a.wikidataId.slice(1)) - Number(b.wikidataId.slice(1)),
  );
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
