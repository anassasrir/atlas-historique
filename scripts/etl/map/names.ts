/**
 * Noms français des batailles que Wikidata ne nomme qu'en anglais (près de la moitié) : règles
 * fixes sur les tournures courantes (« Battle of X » → « Bataille de X »), sans LLM. Le nom de
 * lieu reste celui de Wikidata ; une tournure inconnue garde le nom anglais.
 */

const MONTHS: Record<string, string> = {
  january: "janvier",
  february: "février",
  march: "mars",
  april: "avril",
  may: "mai",
  june: "juin",
  july: "juillet",
  august: "août",
  september: "septembre",
  october: "octobre",
  november: "novembre",
  december: "décembre",
};

/** Ordinaux : [féminin, masculin]. */
const ORDINALS: Record<string, [string, string]> = {
  first: ["Première", "Premier"],
  second: ["Deuxième", "Deuxième"],
  third: ["Troisième", "Troisième"],
  fourth: ["Quatrième", "Quatrième"],
  fifth: ["Cinquième", "Cinquième"],
};

/** « de X » ou « d'X » devant une voyelle. */
const of = (place: string) =>
  /^[AEIOUÂÉÈÎÔaeiouâéèîô]/.test(place) ? `d'${place}` : `de ${place}`;

/** Nom anglais en tête de phrase (« Battle »), suivi d'un lieu sans article. */
type Rule = [RegExp, (m: RegExpMatchArray) => string];

const ORDINAL = `(?:(first|second|third|fourth|fifth) )?`;
const RULES: Rule[] = [
  [
    new RegExp(`^${ORDINAL}(naval )?battle (?:of|at) (?:the )?(.+)$`, "i"),
    ([, ord, naval, place]) =>
      `${ord ? `${ORDINALS[ord.toLowerCase()]![0]} bataille` : "Bataille"}${naval ? " navale" : ""} ${of(place!)}`,
  ],
  [
    new RegExp(`^${ORDINAL}siege of (?:the )?(.+)$`, "i"),
    ([, ord, place]) =>
      `${ord ? `${ORDINALS[ord.toLowerCase()]![1]} siège` : "Siège"} ${of(place!)}`,
  ],
  [
    /^action of (\d{1,2}) ([a-z]+) (\d{3,4})$/i,
    ([, day, month, year]) => {
      const m = MONTHS[month!.toLowerCase()];
      return m ? `Combat du ${day === "1" ? "1er" : day} ${m} ${year}` : "";
    },
  ],
  [/^capture of (?:the )?(.+)$/i, ([, place]) => `Prise ${of(place!)}`],
  [/^conquest of (?:the )?(.+)$/i, ([, place]) => `Conquête ${of(place!)}`],
  [/^sack of (?:the )?(.+)$/i, ([, place]) => `Sac ${of(place!)}`],
  [/^fall of (?:the )?(.+)$/i, ([, place]) => `Chute ${of(place!)}`],
];

/** Nom français déduit du nom anglais, ou undefined si la tournure n'est pas connue. */
export function frenchName(english: string): string | undefined {
  for (const [pattern, build] of RULES) {
    const match = english.trim().match(pattern);
    if (match) return build(match) || undefined;
  }
  return undefined;
}

/**
 * Complète le nom français des événements nommés seulement en anglais ; renvoie le nombre de noms
 * ajoutés.
 */
export function fillFrenchNames(
  entities: { kind: string; name: { fr?: string; en?: string } }[],
): number {
  let added = 0;
  for (const e of entities) {
    if (e.kind !== "event" || e.name.fr || !e.name.en) continue;
    const fr = frenchName(e.name.en);
    if (fr) {
      e.name.fr = fr;
      added++;
    }
  }
  return added;
}
