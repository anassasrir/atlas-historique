/**
 * Noms français et arabes des batailles que Wikidata ne nomme qu'en anglais : règles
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

/** Mois du calendrier grégorien en arabe, dans l'ordre de MONTHS. */
const ARABIC_MONTHS = [
  "يناير",
  "فبراير",
  "مارس",
  "أبريل",
  "مايو",
  "يونيو",
  "يوليو",
  "أغسطس",
  "سبتمبر",
  "أكتوبر",
  "نوفمبر",
  "ديسمبر",
];

/** Ordinaux arabes : [féminin (معركة), masculin (حصار)]. */
const ARABIC_ORDINALS: Record<string, [string, string]> = {
  first: ["الأولى", "الأول"],
  second: ["الثانية", "الثاني"],
  third: ["الثالثة", "الثالث"],
  fourth: ["الرابعة", "الرابع"],
  fifth: ["الخامسة", "الخامس"],
};

/** Tournures anglaises → mot arabe ; `feminine` accorde l'ordinal. */
const ARABIC_RULES: { pattern: RegExp; word: string; feminine: boolean }[] = [
  { pattern: /^battles? (?:of|at) (?:the )?(.+)$/i, word: "معركة", feminine: true },
  { pattern: /^siege of (?:the )?(.+)$/i, word: "حصار", feminine: false },
  { pattern: /^(?:capture|conquest) of (?:the )?(.+)$/i, word: "الاستيلاء على", feminine: false },
  { pattern: /^sack of (?:the )?(.+)$/i, word: "نهب", feminine: false },
  { pattern: /^fall of (?:the )?(.+)$/i, word: "سقوط", feminine: false },
];

/**
 * Nom arabe déduit du nom anglais (« Siege of Raqqa » → « حصار الرقة »), seulement si le lieu a un
 * nom arabe connu (`places` : nom anglais en minuscules → nom arabe) ; sinon undefined.
 */
export function arabicName(
  english: string,
  places: ReadonlyMap<string, string>,
): string | undefined {
  const [, body = "", year] =
    /^(.*?)(?: \((\d{3,4}(?:[–-]\d{2,4})?)\))?$/.exec(english.trim()) ?? [];
  const suffix = year ? ` (${year})` : "";
  const action = /^action of (\d{1,2}) ([a-z]+) (\d{3,4})$/i.exec(body);
  if (action) {
    const month = ARABIC_MONTHS[Object.keys(MONTHS).indexOf(action[2]!.toLowerCase())];
    return month ? `اشتباك ${action[1]} ${month} ${action[3]}` : undefined;
  }
  const [, ordinal, naval, rest = ""] =
    /^(?:(first|second|third|fourth|fifth) )?(naval )?(.+)$/i.exec(body) ?? [];
  for (const { pattern, word, feminine } of ARABIC_RULES) {
    const place = places.get(pattern.exec(rest)?.[1]?.toLowerCase() ?? "");
    if (!place) continue;
    const order = ordinal ? ARABIC_ORDINALS[ordinal.toLowerCase()]![feminine ? 0 : 1] : "";
    return [word, place, naval ? "البحرية" : "", order].filter(Boolean).join(" ") + suffix;
  }
  return undefined;
}

type Named = { kind: string; name: { fr?: string; en?: string; ar?: string } };

/** Noms arabes des lieux, par nom anglais ; un nom anglais porté par deux lieux est écarté. */
function arabicPlaces(entities: readonly Named[]): Map<string, string> {
  const places = new Map<string, string>();
  const ambiguous = new Set<string>();
  for (const { kind, name } of entities) {
    if (kind !== "place" || !name.en || !name.ar) continue;
    const key = name.en.toLowerCase();
    // « طليطلة (إسبانيا) », « فيرونا، إيطاليا » : la précision n'entre pas dans le nom de la bataille.
    const ar = name.ar.replace(/\s*(?:\(.*\)|،.*)$/, "");
    if ((places.get(key) ?? ar) !== ar) ambiguous.add(key);
    places.set(key, ar);
  }
  for (const key of ambiguous) places.delete(key);
  return places;
}

/** Complète le nom arabe des événements sans nom arabe ; renvoie le nombre de noms ajoutés. */
export function fillArabicNames(entities: readonly Named[]): number {
  const places = arabicPlaces(entities);
  let added = 0;
  for (const e of entities) {
    if (e.kind !== "event" || e.name.ar || !e.name.en) continue;
    const ar = arabicName(e.name.en, places);
    if (!ar) continue;
    e.name.ar = ar;
    added++;
  }
  return added;
}
