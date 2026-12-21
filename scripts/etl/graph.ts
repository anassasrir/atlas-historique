/**
 * Graphe autour des dynasties : souverains (`figure`), batailles et sièges (`event`), capitales et
 * lieux (`place`), et leurs relations datées. Lecture des entités Wikidata déjà téléchargées.
 *
 * Relations produites (sujet → objet) :
 * - `rules`      : souverain → dynastie, années du règne (qualificatifs P580/P582 de P39 ou P35) ;
 *                  un membre de la famille régnante (P53) compte aussi avec un titre générique ;
 * - `capital_of` : lieu → dynastie (P36 de la dynastie, avec ses années) ;
 * - `participant`: dynastie → événement (P710 de l'événement) ;
 * - `located_in` : événement → lieu (P276).
 */
import type { FamousDomain } from "../../src/lib/map-layers";
import type { Sphere } from "../../src/atlases/config";
import type { Localized } from "../../src/db/schema";
import { searchText } from "../../src/lib/normalize";
import { assignSlugs } from "./lib/slug";
import type { WbClaim, WbEntity, WbTime } from "./wikidata/entities";
import {
  aliases,
  bestClaims,
  labels,
  parseTime,
  pickYear,
  wikipediaTitles,
  type DatePrecision,
} from "./wikidata/parse";

export type GraphKind = "figure" | "event" | "place";
export type Predicate = "rules" | "capital_of" | "participant" | "located_in";

export interface GraphEntity {
  kind: GraphKind;
  subtype: string;
  /** Catégorie d'un monument (mosquée, madrasa, palais…), voir monuments.ts. */
  category?: string;
  wikidataId: string;
  slug: string;
  name: Localized;
  altNames: string[];
  startYear: number | null;
  startPrecision: DatePrecision;
  endYear: number | null;
  endPrecision: DatePrecision;
  /** Longitude, latitude (WGS 84). */
  location: [number, number] | null;
  spheres: Sphere[];
  searchText: string;
  /** Titres des articles Wikipédia (fr, en, ar) : liens des popups de la carte (3.4). */
  wikipedia?: Partial<Record<"fr" | "en" | "ar", string>>;
  /** Personnage : rôles (occupations P106), lieu principal et notoriété (éditions de Wikipédia). */
  roles?: Localized[];
  place?: string;
  notability?: number;
  /** Dynastie liée imposée par figures.csv (`null` : aucune). */
  polity?: string | null;
  /** Personnage célèbre (famous-figures.csv) : domaine. */
  famous?: FamousDomain;
  /** Œuvres majeures (P800), noms par langue. */
  works?: Localized[];
}

export interface GraphRelation {
  subject: string;
  predicate: Predicate;
  object: string;
  startYear: number | null;
  endYear: number | null;
  qualifier: Record<string, unknown>;
}

export interface Graph {
  entities: GraphEntity[];
  relations: GraphRelation[];
}

/** Dynastie telle que connue du graphe : identifiant, années et sphères. */
export interface PolityRef {
  wikidataId: string;
  startYear: number | null;
  endYear: number | null;
  spheres: Sphere[];
}

/**
 * Titres génériques (sultan, émir, imam…) : ils ne désignent un souverain de la dynastie que portés
 * par un membre de sa famille régnante (P53), et pendant sa période.
 */
export const GENERIC_TITLES: ReadonlySet<string> = new Set([
  "Q43292", // sultan
  "Q166382", // amir
  "Q6417829", // emir
  "Q125482", // imam
  "Q184299", // shah
  "Q181888", // khan
  "Q187878", // khagan
  "Q65997", // caliph
  "Q12097", // king
  "Q1097498", // ruler
  "Q116", // monarch
  "Q39018", // emperor
]);

/** Fonction de souverain pour une dynastie : partagée avec d'autres, ou rattachée par la famille. */
export interface PositionInfo {
  shared: boolean;
}

const EARTH = "http://www.wikidata.org/entity/Q2";

/** Coordonnées terrestres (P625) d'une entité, ou null. */
export function coordinates(entity: WbEntity): [number, number] | null {
  for (const claim of bestClaims(entity, "P625")) {
    const v = claim.mainsnak.datavalue?.value as
      { latitude: number; longitude: number; globe?: string } | undefined;
    if (v && (!v.globe || v.globe === EARTH)) return [v.longitude, v.latitude];
  }
  return null;
}

/** Identifiants des entités visées par une propriété (déclarations retenues). */
export function refs(entity: WbEntity, property: string): string[] {
  return bestClaims(entity, property)
    .map((c) => (c.mainsnak.datavalue?.value as { id?: string } | undefined)?.id)
    .filter((id): id is string => Boolean(id));
}

/** Années d'une déclaration d'après ses qualificatifs de début et de fin. */
export function qualifierYears(
  claim: WbClaim,
  startProperty = "P580",
  endProperty = "P582",
): { start: number | null; end: number | null } {
  const year = (property: string) => {
    const snak = claim.qualifiers?.[property]?.find((q) => q.snaktype === "value");
    return snak ? parseTime(snak.datavalue?.value as WbTime).year : null;
  };
  return { start: year(startProperty), end: year(endProperty) };
}

function overlaps(start: number | null, end: number | null, polity: PolityRef): boolean {
  const from = polity.startYear ?? Number.NEGATIVE_INFINITY;
  const to = polity.endYear ?? Number.POSITIVE_INFINITY;
  const s = start ?? end;
  const e = end ?? start;
  if (s === null || e === null) return false;
  return s <= to && e >= from;
}

/**
 * Règnes d'une personne sur une dynastie : déclarations P39 visant l'une des fonctions de la
 * dynastie. Un règne daté doit recouper les années de la dynastie. Sans dates : une fonction
 * partagée entre dynasties (« Sultan of Egypt ») est écartée ; sinon la vie de la personne (P569,
 * P570) doit recouper la dynastie, quand elle est connue.
 */
export function reigns(
  person: WbEntity,
  positions: ReadonlyMap<string, PositionInfo>,
  polity: PolityRef,
  lifetime: { start: number | null; end: number | null } = { start: null, end: null },
): { start: number | null; end: number | null; position: string }[] {
  return (person.claims?.P39 ?? [])
    .filter((c) => c.rank !== "deprecated" && c.mainsnak.snaktype === "value")
    .flatMap((c) => {
      const position = (c.mainsnak.datavalue?.value as { id?: string } | undefined)?.id;
      const info = position ? positions.get(position) : undefined;
      if (!position || !info) return [];
      const years = qualifierYears(c);
      const dated = years.start !== null || years.end !== null;
      if (dated || info.shared) {
        if (!overlaps(years.start, years.end, polity)) return [];
      } else if (lifetime.start !== null || lifetime.end !== null) {
        if (!overlaps(lifetime.start, lifetime.end, polity)) return [];
      }
      return [{ ...years, position }];
    });
}

/** Chefs d'État déclarés sur la dynastie elle-même (P35), avec leurs années. */
export function headsOfState(
  polity: WbEntity,
): { person: string; start: number | null; end: number | null }[] {
  return bestClaims(polity, "P35").flatMap((c) => {
    const person = (c.mainsnak.datavalue?.value as { id?: string } | undefined)?.id;
    return person ? [{ person, ...qualifierYears(c) }] : [];
  });
}

/** Capitales de la dynastie (P36), avec leurs années quand elles sont connues. */
export function capitals(
  polity: WbEntity,
): { place: string; start: number | null; end: number | null }[] {
  return (polity.claims?.P36 ?? [])
    .filter((c) => c.rank !== "deprecated" && c.mainsnak.snaktype === "value")
    .flatMap((c) => {
      const place = (c.mainsnak.datavalue?.value as { id?: string } | undefined)?.id;
      return place ? [{ place, ...qualifierYears(c) }] : [];
    });
}

interface Draft {
  kind: GraphKind;
  subtype: string;
  entity: WbEntity;
  start: { year: number; precision: DatePrecision } | undefined;
  end: { year: number; precision: DatePrecision } | undefined;
  location: [number, number] | null;
}

/** Bataille navale sur Wikidata (P31) : affichée à part sur la carte (3.4). */
const NAVAL_BATTLE = "Q1261499";

function draft(kind: GraphKind, entity: WbEntity, siege = false): Draft {
  if (kind === "figure")
    return {
      kind,
      subtype: "souverain",
      entity,
      start: pickYear(entity, "P569", "earliest"),
      end: pickYear(entity, "P570", "latest"),
      location: null,
    };
  if (kind === "event")
    return {
      kind,
      subtype: siege
        ? "siege"
        : refs(entity, "P31").includes(NAVAL_BATTLE)
          ? "bataille_navale"
          : "bataille",
      entity,
      start: pickYear(entity, "P585", "earliest") ?? pickYear(entity, "P580", "earliest"),
      end: pickYear(entity, "P582", "latest") ?? pickYear(entity, "P585", "latest"),
      location: coordinates(entity),
    };
  return {
    kind,
    subtype: "lieu",
    entity,
    start: pickYear(entity, "P571", "earliest"),
    end: pickYear(entity, "P576", "latest"),
    location: coordinates(entity),
  };
}

/** Règne saisi à la main : personne et dynastie (identifiants Wikidata), années. */
export interface CuratedRuler {
  person: string;
  polity: string;
  start: number;
  end: number;
}

/** Être humain (P31). */
const HUMAN = "Q5";
/**
 * Personne réelle : Wikidata donne aussi des fonctions de chef d'État à des personnages de
 * fiction, à des juntes et à des pages de listes. Sans aucun type : gardée.
 */
export function isHuman(entity: WbEntity): boolean {
  const types = refs(entity, "P31");
  return types.length === 0 || types.includes(HUMAN);
}

export interface GraphInput {
  polities: readonly PolityRef[];
  /** Entités Wikidata des dynasties (pour P35 et P36). */
  polityEntities: ReadonlyMap<string, WbEntity>;
  /** Fonction de souverain → dynastie (slug ignoré ici : identifiant Wikidata de la dynastie). */
  positions: ReadonlyMap<string, string[]>;
  /** Famille régnante (P53) → dynasties. */
  families: ReadonlyMap<string, string[]>;
  /** Souverains possibles trouvés par SPARQL : titulaires des fonctions, membres des familles. */
  holders: ReadonlySet<string>;
  /** Événements trouvés par SPARQL : événement → { dynasties participantes, siège ? }. */
  events: ReadonlyMap<string, { polities: string[]; siege: boolean }>;
  /** Toutes les entités téléchargées (personnes, événements, lieux). */
  entities: ReadonlyMap<string, WbEntity>;
  /** Règnes saisis à la main (data/curated/rulers.csv), que Wikidata rattache ailleurs. */
  curatedRulers?: readonly CuratedRuler[];
  /** Première année gardée pour les événements (période des atlas). */
  minYear: number;
  /**
   * Autres identifiants d'une dynastie (geo-mapping.csv : l'État au lieu de la dynastie, par
   * exemple) → identifiant de la dynastie. Un événement cité avec l'un d'eux est rattaché à la
   * dynastie s'il tombe dans ses dates.
   */
  aliases?: ReadonlyMap<string, string>;
  /** Slugs déjà publiés, par type (data/curated/entity-slugs.csv) : jamais changés. */
  lockedSlugs?: ReadonlyMap<string, ReadonlyMap<string, string>>;
}

/** Assemble entités et relations, attribue les slugs et les sphères (celles des dynasties liées). */
export function buildGraph(input: GraphInput): {
  graph: Graph;
  dropped: { events: string[]; missing: string[] };
} {
  const polityById = new Map(input.polities.map((p) => [p.wikidataId, p]));
  const drafts = new Map<string, Draft>();
  const spheres = new Map<string, Set<Sphere>>();
  const relations: GraphRelation[] = [];
  const missing = new Set<string>();
  const droppedEvents: string[] = [];

  const link = (id: string, polity: PolityRef) => {
    const set = spheres.get(id) ?? new Set<Sphere>();
    polity.spheres.forEach((s) => set.add(s));
    spheres.set(id, set);
  };
  const get = (id: string) => {
    // Une dynastie est déjà une entité (polity) : elle reste un bout de relation, jamais recréée.
    if (polityById.has(id)) return undefined;
    const entity = input.entities.get(id);
    if (!entity || entity.missing !== undefined) {
      missing.add(id);
      return undefined;
    }
    return entity;
  };

  // Souverains : fonctions de la dynastie (P39), puis P35 sur la dynastie.
  const positionInfo = new Map<string, Map<string, PositionInfo>>();
  for (const [position, polities] of input.positions)
    for (const polity of polities) {
      const map = positionInfo.get(polity) ?? new Map<string, PositionInfo>();
      map.set(position, { shared: polities.length > 1 });
      positionInfo.set(polity, map);
    }
  const rulerKeys = new Set<string>();
  const ruled = new Set<string>();
  const addRule = (
    person: string,
    polity: PolityRef,
    start: number | null,
    end: number | null,
    via: string,
  ) => {
    const key = `${person}|${polity.wikidataId}|${start}`;
    if (rulerKeys.has(key)) return;
    rulerKeys.add(key);
    ruled.add(person);
    relations.push({
      subject: person,
      predicate: "rules",
      object: polity.wikidataId,
      startYear: start,
      endYear: end,
      qualifier: { origin: "wikidata", via },
    });
    link(person, polity);
  };
  // Pour un membre de la famille, les fonctions de la dynastie et les titres génériques comptent
  // comme propres : la famille lève l'ambiguïté d'une fonction partagée.
  const familyPositions = (polityId: string) => {
    const map = new Map<string, PositionInfo>();
    for (const title of [...GENERIC_TITLES, ...(positionInfo.get(polityId)?.keys() ?? [])])
      map.set(title, { shared: false });
    return map;
  };
  for (const person of input.holders) {
    const entity = get(person);
    if (!entity || !isHuman(entity)) continue;
    const inFamily = new Set(refs(entity, "P53").flatMap((f) => input.families.get(f) ?? []));
    const lifetime = {
      start: pickYear(entity, "P569", "earliest")?.year ?? null,
      end: pickYear(entity, "P570", "latest")?.year ?? null,
    };
    for (const polity of input.polities) {
      const own = positionInfo.get(polity.wikidataId);
      // Membre d'une autre famille régnante : les fonctions partagées ne le rattachent pas ici.
      const positions = inFamily.has(polity.wikidataId)
        ? familyPositions(polity.wikidataId)
        : inFamily.size > 0 && own
          ? new Map([...own].filter(([, info]) => !info.shared))
          : own;
      if (!positions) continue;
      for (const r of reigns(entity, positions, polity, lifetime))
        addRule(person, polity, r.start, r.end, r.position);
    }
    if (ruled.has(person) && !drafts.has(person)) drafts.set(person, draft("figure", entity));
  }
  for (const r of input.curatedRulers ?? []) {
    const polity = polityById.get(r.polity);
    const entity = get(r.person);
    if (!polity || !entity) continue;
    addRule(r.person, polity, r.start, r.end, "rulers.csv");
    if (!drafts.has(r.person)) drafts.set(r.person, draft("figure", entity));
  }
  for (const polity of input.polities) {
    const polityEntity = input.polityEntities.get(polity.wikidataId);
    if (!polityEntity) continue;
    for (const h of headsOfState(polityEntity)) {
      const entity = get(h.person);
      if (!entity || !isHuman(entity)) continue;
      addRule(h.person, polity, h.start, h.end, "P35");
      if (!drafts.has(h.person)) drafts.set(h.person, draft("figure", entity));
    }
    for (const c of capitals(polityEntity)) {
      const entity = get(c.place);
      if (!entity) continue;
      relations.push({
        subject: c.place,
        predicate: "capital_of",
        object: polity.wikidataId,
        startYear: c.start,
        endYear: c.end,
        qualifier: { origin: "wikidata" },
      });
      link(c.place, polity);
      if (!drafts.has(c.place)) drafts.set(c.place, draft("place", entity));
    }
  }

  // Batailles et sièges, avec leur lieu.
  for (const [id, info] of input.events) {
    const entity = get(id);
    if (!entity) continue;
    const d = draft("event", entity, info.siege);
    if (!d.start || d.start.year < input.minYear) {
      droppedEvents.push(id);
      continue;
    }
    drafts.set(id, d);
    for (const cited of info.polities) {
      const alias = input.aliases?.get(cited);
      const polity = polityById.get(alias ?? cited);
      if (!polity) continue;
      if (alias && !overlaps(d.start.year, null, polity)) continue;
      const polityId = polity.wikidataId;
      relations.push({
        subject: polityId,
        predicate: "participant",
        object: id,
        startYear: d.start.year,
        endYear: null,
        qualifier: { origin: "wikidata" },
      });
      link(id, polity);
    }
    for (const placeId of refs(entity, "P276")) {
      const place = get(placeId);
      if (!place) continue;
      relations.push({
        subject: id,
        predicate: "located_in",
        object: placeId,
        startYear: d.start.year,
        endYear: null,
        qualifier: { origin: "wikidata" },
      });
      const placeSpheres = spheres.get(placeId) ?? new Set<Sphere>();
      spheres.get(id)?.forEach((sphere) => placeSpheres.add(sphere));
      spheres.set(placeId, placeSpheres);
      if (!drafts.has(placeId)) drafts.set(placeId, draft("place", place));
      // Un événement sans coordonnées prend celles de son lieu.
      d.location ??= coordinates(place);
    }
  }

  const entities: GraphEntity[] = [];
  for (const kind of ["figure", "event", "place"] as const) {
    const ofKind = [...drafts.values()].filter((d) => d.kind === kind);
    const slugs = assignSlugs(
      ofKind.map((d) => ({
        wikidataId: d.entity.id,
        name: labels(d.entity),
        year: d.start?.year ?? null,
      })),
      [],
      input.lockedSlugs?.get(kind),
    );
    for (const d of ofKind) {
      const name = labels(d.entity);
      const alt = aliases(d.entity);
      entities.push({
        kind,
        subtype: d.subtype,
        wikidataId: d.entity.id,
        slug: slugs.get(d.entity.id)!,
        name,
        altNames: alt,
        startYear: d.start?.year ?? null,
        startPrecision: d.start?.precision ?? "year",
        endYear: d.end?.year ?? null,
        endPrecision: d.end?.precision ?? "year",
        location: d.location,
        spheres: [...(spheres.get(d.entity.id) ?? [])].sort(),
        searchText: searchText([name.fr, name.en, name.ar, ...alt]),
        wikipedia: wikipediaTitles(d.entity),
      });
    }
  }
  // Relations dont les deux bouts sont connus (un lieu manquant écarte sa relation), sans le règne
  // non daté d'un souverain dont un règne daté sur la même dynastie est connu.
  const known = new Set([
    ...entities.map((e) => e.wikidataId),
    ...input.polities.map((p) => p.wikidataId),
  ]);
  const datedRule = new Set(
    relations
      .filter((r) => r.predicate === "rules" && (r.startYear !== null || r.endYear !== null))
      .map((r) => `${r.subject}|${r.object}`),
  );
  const redundant = (r: GraphRelation) =>
    r.predicate === "rules" &&
    r.startYear === null &&
    r.endYear === null &&
    datedRule.has(`${r.subject}|${r.object}`);
  return {
    graph: {
      entities,
      relations: relations.filter(
        (r) => known.has(r.subject) && known.has(r.object) && !redundant(r),
      ),
    },
    dropped: { events: droppedEvents.sort(), missing: [...missing].sort() },
  };
}
