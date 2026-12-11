/**
 * Corrections éditoriales relues à la main (data/curated/overrides.yaml).
 * Pour l'instant : la liste des personnes sans représentation figurative (décision 0005).
 */
import { parse } from "yaml";

/** `scene` : événement dont l'illustration représente une personne des autres groupes. */
export const GROUPS = ["prophete", "compagnon", "ahl-al-bayt", "scene"] as const;

export interface Overrides {
  /** Identifiants Wikidata des personnes et scènes dont les images figuratives sont masquées. */
  noFigurative: Set<string>;
}

export function readOverrides(text: string): Overrides {
  const data = (parse(text) ?? {}) as { no_figurative_images?: unknown };
  const list = data.no_figurative_images ?? [];
  if (!Array.isArray(list))
    throw new Error("overrides.yaml : no_figurative_images doit être une liste");
  const noFigurative = new Set<string>();
  list.forEach((entry: { wikidata_id?: unknown; group?: unknown }, index) => {
    const where = `overrides.yaml, no_figurative_images[${index}]`;
    const id = String(entry?.wikidata_id ?? "");
    if (!/^Q\d+$/.test(id)) throw new Error(`${where} : identifiant « ${id} »`);
    if (!GROUPS.includes(entry.group as (typeof GROUPS)[number]))
      throw new Error(
        `${where} : groupe « ${String(entry.group)} » (attendu : ${GROUPS.join(", ")})`,
      );
    if (noFigurative.has(id)) throw new Error(`${where} : ${id} en double`);
    noFigurative.add(id);
  });
  return { noFigurative };
}
