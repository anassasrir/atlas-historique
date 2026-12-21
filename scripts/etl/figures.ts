/**
 * Personnages importants (plan 2026-12-13) : savants, voyageurs, chefs, fondatrices… en plus
 * des souverains. Deux sources, sans LLM :
 *
 * - Wikidata : personnes (Q5) de religion musulmane (P140), nées entre 560 et 1960, avec un article
 *   dans au moins `MIN_SITELINKS` éditions de Wikipédia (critère de notoriété) ;
 * - `data/curated/figures.csv` : personnes que ce seuil manque, ou non musulmanes qui comptent dans
 *   l'histoire de l'atlas (Maïmonide), chacune avec sa source. Une ligne peut aussi corriger un
 *   personnage trouvé sur Wikidata : lieu principal, dynastie liée (`-` : aucune), nom ou rôle.
 *
 * - `data/curated/famous-figures.csv` : personnages célèbres (modèle de la page Lumni), mêmes
 *   colonnes plus leur domaine (`FAMOUS_DOMAINS`) ; fiche détaillée avec biographie, œuvres
 *   majeures (P800) et contemporain européen ;
 * - `data/curated/regional-figures.csv` : personnages célèbres des autres atlas (Europe, Amériques),
 *   mêmes colonnes plus leurs sphères (`spheres`, séparées par « ; »).
 *
 * Chaque personnage entre dans le graphe comme une figure de sous-type `personnage`, placée à son
 * lieu principal : lieu d'activité (P937), sinon de mort (P20), sinon de naissance (P19).
 */
import { searchText } from "../../src/lib/normalize";
import type { Sphere } from "../../src/atlases/config";
import type { Localized } from "../../src/db/schema";
import { FAMOUS_DOMAINS, type FamousDomain } from "../../src/lib/map-layers";
import { coordinates, refs, type GraphEntity } from "./graph";
import { parseCsv } from "./lib/csv";
import { slugify } from "./lib/slug";
import { values } from "./wikidata/sparql";
import type { WbEntity } from "./wikidata/entities";
import { aliases, labels, pickYear, wikipediaTitles } from "./wikidata/parse";

/** Seuil de notoriété : nombre d'éditions de Wikipédia. */
export const MIN_SITELINKS = 30;
/** Rôles gardés par personnage (P106, dans l'ordre de Wikidata). */
export const ROLES_MAX = 2;
/** Occupations lues par personnage : de quoi garder deux rôles une fois les répétitions ôtées. */
export const ROLES_READ = 4;
/** Œuvres majeures gardées par personnage célèbre (P800, dans l'ordre de Wikidata). */
export const WORKS_MAX = 4;
/** Islam et ses branches (P140). */
export const ISLAM = [
  "Q432",
  "Q483654",
  "Q9585",
  "Q48226",
  "Q1170026",
  "Q160851",
  "Q1131013",
  "Q234364",
];

/** Requête de découverte : identifiant et nombre d'éditions de Wikipédia. */
export function discoveryQuery(minSitelinks = MIN_SITELINKS): string {
  return `SELECT DISTINCT ?person ?n WHERE {
    VALUES ?islam { ${ISLAM.map((q) => `wd:${q}`).join(" ")} }
    ?person wdt:P140 ?islam ; wdt:P31 wd:Q5 ; wikibase:sitelinks ?n ; wdt:P569 ?born .
    FILTER(?n >= ${minSitelinks} && YEAR(?born) >= 560 && YEAR(?born) <= 1960)
  }`;
}

/** Requête de notoriété des listes manuelles : nombre d'éditions de Wikipédia de chaque personne. */
export function notabilityQuery(ids: readonly string[]): string {
  return `SELECT ?person ?n WHERE { ${values("person", ids)} ?person wikibase:sitelinks ?n . }`;
}

export interface CuratedFigure {
  wikidataId: string;
  source: string;
  /** Lieu principal imposé (identifiant Wikidata). */
  place?: string;
  /** Dynastie liée imposée (slug) ; `null` : affiché sans dynastie. */
  polity?: string | null;
  /** Nom imposé, par langue (« Ibn Rushd (Averroès) »). */
  name?: Localized;
  /** Rôle imposé, par langue, à la place de ceux de Wikidata. */
  role?: Localized;
  /** Personnage célèbre : domaine (famous-figures.csv). */
  domain?: FamousDomain;
  /** Sphères (regional-figures.csv) ; monde musulman si absentes. */
  spheres?: Sphere[];
}

/** Sphères acceptées dans regional-figures.csv. */
const SPHERES: readonly Sphere[] = ["muslim", "african", "european", "asian", "americas"];

/** Valeurs par langue des colonnes `<prefixe>_fr`, `_en`, `_ar` ; undefined si toutes vides. */
function localized(row: Record<string, string | undefined>, prefix: string): Localized | undefined {
  const out: Localized = {};
  for (const lang of ["fr", "en", "ar"] as const) {
    const value = row[`${prefix}_${lang}`]?.trim();
    if (value) out[lang] = value;
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

/**
 * Lit `figures.csv` ou `famous-figures.csv` ; vérifie identifiant, doublons, source, note, lieu,
 * dynastie (slug connu quand `slugs` est donné) et domaine (colonne `domain`, si présente).
 */
export function readCuratedFigures(
  csv: string,
  sources: ReadonlySet<string>,
  slugs?: ReadonlySet<string>,
  file: string = "figures.csv",
): CuratedFigure[] {
  const seen = new Set<string>();
  return parseCsv(csv).map((row, i) => {
    const where = `${file}, ligne ${i + 2}`;
    const wikidataId = row.wikidata_id?.trim() ?? "";
    if (!/^Q\d+$/.test(wikidataId)) throw new Error(`${where} : identifiant « ${wikidataId} »`);
    if (seen.has(wikidataId)) throw new Error(`${where} : ${wikidataId} en double`);
    seen.add(wikidataId);
    const source = row.source?.trim() ?? "";
    if (!sources.has(source)) throw new Error(`${where} : source « ${source} » inconnue`);
    if (!row.note?.trim()) throw new Error(`${where} : note manquante`);
    const place = row.place?.trim();
    if (place && !/^Q\d+$/.test(place)) throw new Error(`${where} : lieu « ${place} »`);
    const polity = row.polity?.trim();
    if (polity && polity !== "-" && slugs && !slugs.has(polity))
      throw new Error(`${where} : dynastie « ${polity} » inconnue`);
    const name = localized(row, "name");
    const role = localized(row, "role");
    const domain = row.domain?.trim();
    if (domain !== undefined && !FAMOUS_DOMAINS.includes(domain as FamousDomain))
      throw new Error(`${where} : domaine « ${domain} » inconnu`);
    const spheres = row.spheres?.split(";").map((s) => s.trim() as Sphere);
    if (spheres && !spheres.every((s) => SPHERES.includes(s)))
      throw new Error(`${where} : sphères « ${row.spheres} »`);
    return {
      wikidataId,
      source,
      ...(place ? { place } : {}),
      ...(polity ? { polity: polity === "-" ? null : polity } : {}),
      ...(name ? { name } : {}),
      ...(role ? { role } : {}),
      ...(domain ? { domain: domain as FamousDomain } : {}),
      ...(spheres ? { spheres } : {}),
    };
  });
}

/**
 * Réunit les listes manuelles ; un personnage ne peut être que dans l'une (les corrections d'un
 * personnage célèbre vont dans famous-figures.csv ou regional-figures.csv).
 */
export function mergeCurated(...lists: readonly CuratedFigure[][]): Map<string, CuratedFigure> {
  const out = new Map<string, CuratedFigure>();
  for (const list of lists)
    for (const c of list) {
      if (out.has(c.wikidataId)) throw new Error(`${c.wikidataId} dans deux listes de personnages`);
      out.set(c.wikidataId, c);
    }
  return out;
}

/** Nombre d'éditions de Wikipédia d'une entité (sitelinks `xxwiki`, hors projets frères). */
export function sitelinkCount(entity: WbEntity): number {
  const OTHER = new Set(["commonswiki", "specieswiki", "metawiki", "wikidatawiki", "sourceswiki"]);
  return Object.keys(entity.sitelinks ?? {}).filter((k) => k.endsWith("wiki") && !OTHER.has(k))
    .length;
}

/**
 * Lieu principal : celui imposé par `figures.csv`, sinon activité (P937), sinon mort (P20), sinon
 * naissance (P19).
 */
export function mainPlace(entity: WbEntity, curated?: CuratedFigure): string | null {
  if (curated?.place) return curated.place;
  for (const property of ["P937", "P20", "P19"]) {
    const [place] = refs(entity, property);
    if (place) return place;
  }
  return null;
}

/**
 * Occupations (P106) qui disent le mieux pourquoi un personnage célèbre figure dans son domaine.
 * Wikidata ne les classe pas : Brigitte Bardot y est d'abord chanteuse.
 */
const DOMAIN_ROLES: Partial<Record<FamousDomain, readonly string[]>> = {
  // Physicien, mathématicien, astronome, inventeur, ingénieur, chimiste, physicien théoricien,
  // aviateur, astronaute, naturaliste, informaticien, biologiste, botaniste, explorateur.
  sciences: [
    ...["Q169470", "Q170790", "Q11063", "Q205375", "Q81096", "Q593644", "Q19350898", "Q2095549"],
    ...["Q11631", "Q18805", "Q82594", "Q864503", "Q2374149", "Q11900058", "Q188094"],
  ],
  // Médecin, chirurgien, biologiste, neurologue, bactériologiste, pharmacologue, psychiatre.
  medecine: ["Q39631", "Q774306", "Q2919046", "Q783906", "Q15816836", "Q2114605", "Q211346"],
  // Philosophe, sociologue, essayiste, anthropologue, pédagogue, historien.
  philosophie: ["Q4964182", "Q2306091", "Q11774202", "Q4773904", "Q1231865", "Q201788"],
  // Romancier, poète, dramaturge, écrivain, nouvelliste, essayiste.
  lettres: ["Q6625963", "Q49757", "Q214917", "Q36180", "Q15949613", "Q11774202"],
  // Historien, archéologue, anthropologue, journaliste.
  histoire: ["Q201788", "Q3621491", "Q4773904", "Q1930187"],
  // Explorateur, voyageur, navigateur, géographe, conquistador.
  voyage: ["Q11900058", "Q12356615", "Q12038843", "Q901402", "Q126236"],
  // Peintre, sculpteur, architecte, photographe, dessinateur, graveur, danseurs, couturiers.
  arts: [
    ...["Q1028181", "Q1281618", "Q42973", "Q33231", "Q15296811", "Q11569986", "Q2490358"],
    ...["Q3501317", "Q805221"],
  ],
  // Chanteur, compositeur, auteurs-compositeurs, pianiste, chef d'orchestre, guitariste, violoniste.
  musique: [
    ...["Q177220", "Q36834", "Q488205", "Q753110", "Q486748", "Q158852", "Q855091", "Q1259917"],
    ...["Q2865819", "Q15981151"],
  ],
  // Réalisateur, acteur de cinéma, acteur.
  cinema: ["Q2526255", "Q10800557", "Q33999"],
  // Un métier par sport.
  sport: [
    ...["Q937857", "Q10833314", "Q11338576", "Q4009406", "Q2309784", "Q10841764", "Q10873124"],
    ...["Q4439155", "Q10871364", "Q13381753", "Q3665646", "Q12299841", "Q11774891", "Q13382122"],
    ...["Q13381428", "Q11513337"],
  ],
};

/** Occupations d'une personne, celles de son domaine d'abord, sinon dans l'ordre de Wikidata. */
export function orderedRoles(entity: WbEntity, domain?: FamousDomain): string[] {
  const preferred = new Set(domain ? DOMAIN_ROLES[domain] : []);
  const all = refs(entity, "P106");
  return [...all.filter((r) => preferred.has(r)), ...all.filter((r) => !preferred.has(r))];
}

/** Rôles sans répétition : « acteur, acteur de cinéma » ne garde que le premier. */
export function distinctRoles(roles: readonly Localized[]): Localized[] {
  const text = (l: Localized) => l.fr ?? l.en ?? l.ar ?? "";
  return roles.filter(
    (role, i) =>
      !roles
        .slice(0, i)
        .some((r) => text(role).startsWith(text(r)) || text(r).startsWith(text(role))),
  );
}

/** Formes masculine (P3321) et féminine (P2521) d'un libellé d'occupation. */
const GENDER_FORM: Record<string, string> = { Q6581097: "P3321", Q6581072: "P2521" };

/**
 * Libellé d'une occupation accordé au sexe de la personne (P21) : « historien » plutôt que
 * « historien ou historienne », quand Wikidata donne la forme ; sinon le libellé.
 */
export function roleLabel(occupation: WbEntity, sex: string | undefined): Localized {
  const base = labels(occupation);
  const property = sex ? GENDER_FORM[sex] : undefined;
  if (!property) return base;
  const out: Localized = { ...base };
  for (const claim of occupation.claims?.[property] ?? []) {
    const v = claim.mainsnak.datavalue?.value as { text?: string; language?: string } | undefined;
    if (v?.text && (v.language === "fr" || v.language === "en" || v.language === "ar"))
      out[v.language] = v.text;
  }
  return out;
}

/** Œuvres majeures (P800) d'un personnage célèbre, noms par langue (sans nom : écartées). */
export function majorWorks(entity: WbEntity, entities: ReadonlyMap<string, WbEntity>): Localized[] {
  return refs(entity, "P800")
    .map((id) => entities.get(id))
    .filter((w): w is WbEntity => !!w)
    .map((w) => labels(w))
    .filter((l) => l.fr || l.en || l.ar)
    .slice(0, WORKS_MAX);
}

/** Personnage du graphe : figure de sous-type `personnage`, avec rôles, lieu et notoriété. */
export type FigureEntity = GraphEntity & { roles: Localized[]; place: string; notability: number };

export interface FiguresInput {
  /** Identifiants retenus (découverte et liste manuelle). */
  ids: readonly string[];
  /** Notoriété donnée par la découverte (sinon comptée sur l'entité). */
  notability: ReadonlyMap<string, number>;
  /** Personnes, lieux et occupations. */
  entities: ReadonlyMap<string, WbEntity>;
  /** Déjà dans le graphe (souverains) : non dupliqués, complétés (voir `enrich`). */
  known: ReadonlySet<string>;
  /** Slugs déjà pris dans le graphe. */
  taken?: ReadonlySet<string>;
  /** Corrections de `figures.csv` (lieu, dynastie, nom, rôle). */
  curated?: ReadonlyMap<string, CuratedFigure>;
}

/**
 * Personnages, et identifiants écartés avec la raison (sans dates, sans lieu situé). Ceux déjà
 * dans le graphe (souverains connus : Saladin, Abdelkrim) sont rendus à part, dans `known`, pour
 * compléter l'entité existante sans la dupliquer.
 */
function worksOf(entity: WbEntity, entities: ReadonlyMap<string, WbEntity>) {
  const works = majorWorks(entity, entities);
  return works.length > 0 ? { works } : {};
}

export function buildFigures(input: FiguresInput): {
  figures: FigureEntity[];
  known: FigureEntity[];
  dropped: { id: string; reason: string }[];
} {
  const figures: FigureEntity[] = [];
  const known: FigureEntity[] = [];
  const dropped: { id: string; reason: string }[] = [];
  const slugs = new Set<string>(input.taken);
  for (const id of input.ids) {
    const entity = input.entities.get(id);
    if (!entity) {
      dropped.push({ id, reason: "introuvable" });
      continue;
    }
    const born = pickYear(entity, "P569", "earliest");
    const died = pickYear(entity, "P570", "latest");
    if (!born && !died) {
      dropped.push({ id, reason: "sans dates" });
      continue;
    }
    const fix = input.curated?.get(id);
    const place = mainPlace(entity, fix);
    const placeEntity = place ? input.entities.get(place) : undefined;
    const location = placeEntity ? coordinates(placeEntity) : null;
    if (!place || !location) {
      dropped.push({ id, reason: "sans lieu situé" });
      continue;
    }
    const name = { ...labels(entity), ...fix?.name };
    const alt = aliases(entity);
    const sex = refs(entity, "P21")[0];
    const roles = fix?.role
      ? [fix.role]
      : distinctRoles(
          orderedRoles(entity, fix?.domain)
            .slice(0, ROLES_READ)
            .map((r) => input.entities.get(r))
            .filter((r): r is WbEntity => !!r)
            .map((r) => roleLabel(r, sex))
            .filter((l) => l.fr || l.en || l.ar),
        ).slice(0, ROLES_MAX);
    const isKnown = input.known.has(id);
    const base = slugify(name.fr || name.en || "") || id.toLowerCase();
    const slug = isKnown || !slugs.has(base) ? base : `${base}-${id.toLowerCase()}`;
    if (!isKnown) slugs.add(slug);
    (isKnown ? known : figures).push({
      kind: "figure",
      subtype: "personnage",
      wikidataId: id,
      slug,
      name,
      altNames: alt,
      startYear: born?.year ?? null,
      startPrecision: born?.precision ?? "year",
      endYear: died?.year ?? null,
      endPrecision: died?.precision ?? "year",
      location,
      spheres: fix?.spheres ?? ["muslim"],
      searchText: searchText([name.fr, name.en, name.ar, ...alt]),
      wikipedia: wikipediaTitles(entity),
      roles,
      place,
      ...(fix?.polity !== undefined ? { polity: fix.polity } : {}),
      ...(fix?.domain ? { famous: fix.domain } : {}),
      ...(fix?.domain ? worksOf(entity, input.entities) : {}),
      // Ajout manuel : au moins le seuil, pour ne pas finir en bas des listes.
      notability: input.notability.get(id) ?? Math.max(sitelinkCount(entity), MIN_SITELINKS),
    });
  }
  return { figures, known, dropped };
}

/**
 * Complète une entité du graphe (souverain) avec ses données de personnage : rôles, lieu,
 * notoriété, dynastie imposée ; position et liens Wikipédia seulement s'ils manquent ; nom
 * seulement s'il est imposé par figures.csv.
 */
export function enrich(entity: GraphEntity, figure: FigureEntity, curated?: CuratedFigure): void {
  entity.roles = figure.roles;
  entity.place = figure.place;
  entity.notability = figure.notability;
  entity.location ??= figure.location;
  entity.wikipedia ??= figure.wikipedia;
  if (figure.polity !== undefined) entity.polity = figure.polity;
  if (figure.famous) entity.famous = figure.famous;
  if (figure.works) entity.works = figure.works;
  if (curated?.name) entity.name = { ...entity.name, ...curated.name };
}
