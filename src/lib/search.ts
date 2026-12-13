/**
 * Recherche instantanée (étape 5) : un index statique par langue, chargé au premier focus du
 * champ, et un classement fait dans le navigateur. Chaque entrée garde ses noms dans les trois
 * langues, normalisés (`normalizeForSearch`) : « يوسف » et « Youssef » mènent à la même page.
 */
import { normalizeForSearch } from "./normalize";

/** Types d'entités, dans l'ordre des segments d'adresse. */
export const SEARCH_KINDS = ["dynasties", "figures", "battles", "places"] as const;
export type SearchKind = (typeof SEARCH_KINDS)[number];

/** Entrée de l'index : [type, identifiant, nom affiché, précision (dates), texte, poids]. */
export type SearchEntry = [
  kind: number,
  id: string,
  label: string,
  detail: string,
  text: string,
  weight: number,
];

export interface SearchSource {
  kind: SearchKind;
  id: string;
  label: string;
  detail: string;
  /** Tous les noms connus (trois langues, nom arabe, variantes). */
  names: readonly (string | undefined)[];
  weight: number;
}

/**
 * Index compact : noms normalisés et dédoublonnés, une ligne par entité. Une entité sans nom dans la
 * langue (libellé Wikidata manquant) prend son premier nom connu, sinon son identifiant : un nom
 * vide faisait planter la recherche (« ra », v0.4.0).
 */
export function buildSearchIndex(sources: readonly SearchSource[]): SearchEntry[] {
  return sources.map((source) => {
    const s = { ...source, label: source.label || source.names.find(Boolean) || source.id };
    const seen = new Set<string>();
    for (const name of [s.label, ...s.names]) {
      const n = name ? normalizeForSearch(name) : "";
      if (n) seen.add(n);
    }
    return [SEARCH_KINDS.indexOf(s.kind), s.id, s.label, s.detail, [...seen].join(" | "), s.weight];
  });
}

/** Adresse d'une entrée (sans la langue) : `/<atlas>/<type>/<id>`. */
export const entryHref = (atlas: string, [kind, id]: SearchEntry) =>
  `/${atlas}/${SEARCH_KINDS[kind]}/${id}`;

/**
 * Entrées qui contiennent tous les mots de la requête (au moins 2 caractères). Le nom affiché
 * qui commence par la requête passe d'abord, puis un mot qui commence par elle, puis le reste ;
 * à rang égal le poids (notoriété), puis le nom le plus court.
 */
export function search(index: readonly SearchEntry[], query: string, max = 10): SearchEntry[] {
  const q = normalizeForSearch(query);
  if (q.length < 2) return [];
  const words = q.split(" ");
  const scored: [SearchEntry, number][] = [];
  for (const entry of index) {
    const text = entry[4];
    if (!words.every((w) => text.includes(w))) continue;
    // Index antérieur ou altéré : une entrée sans nom affiché ne doit pas casser la recherche.
    const label = normalizeForSearch(entry[2] ?? "");
    const rank = label.startsWith(q)
      ? 3
      : text.startsWith(q) || text.includes(` ${q}`) || text.includes(`| ${q}`)
        ? 2
        : 1;
    scored.push([entry, rank]);
  }
  return scored
    .sort((a, b) => b[1] - a[1] || b[0][5] - a[0][5] || a[0][2].length - b[0][2].length)
    .slice(0, max)
    .map(([entry]) => entry);
}
