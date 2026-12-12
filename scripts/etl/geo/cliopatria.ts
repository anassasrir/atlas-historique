/**
 * Cliopatria (Seshat, CC BY 4.0) → territoires datés des dynasties de polities.csv.
 *
 * - Formes `POLITY` : rattachées par leur identifiant Wikidata (polities.csv, puis geo-mapping.csv).
 * - Formes `RELATION` : leur nom décrit le lien (« (A nominally subject to B) », « (A subject to B) »,
 *   « (Alliance between A and B) ») ; « nominally subject » donne `control = nominal`, « subject »
 *   donne `vassal`, avec B comme suzerain, sur les années de la relation.
 */
import type { MultiPolygonGeometry, PolygonGeometry } from "./types";

/** `occupe` : occupation militaire au sens de l'ONU (formes manuelles, décision 0005). */
export type Control = "direct" | "vassal" | "nominal" | "occupe";

export interface ClioProperties {
  Name: string;
  FromYear: number;
  ToYear: number;
  Type: "POLITY" | "RELATION";
  Wikidata: string;
  Components: string;
}

export interface ClioFeature {
  type: "Feature";
  properties: ClioProperties;
  geometry: PolygonGeometry | MultiPolygonGeometry | null;
}

export interface TerritoryProperties {
  slug: string;
  from: number;
  to: number;
  control: Control;
  /** Slug du suzerain s'il est dans la liste, sinon null (voir `overlordName`). */
  overlord: string | null;
  overlordName: string | null;
  /** Nom de la forme dans Cliopatria (ou source d'une forme manuelle). */
  ref: string;
  /** Clé d'une note affichée au survol (`map.notes.<clé>`), formes manuelles seulement. */
  note?: string | null;
  /** Date de fin retenue de la dynastie quand la forme la dépasse (AV-3-009) : atténuée sur la carte. */
  beyondEnd?: number;
  /** État dépendant (`dependencies.csv`) : clé de la mention, `protectorat.france`. */
  dependency?: string;
}

export interface Territory {
  type: "Feature";
  properties: TerritoryProperties;
  geometry: PolygonGeometry | MultiPolygonGeometry;
}

export interface Relation {
  kind: "nominal" | "vassal" | "alliance" | "union";
  subject: string;
  object: string;
}

/** Cliopatria met parfois un nom entre parenthèses (« (Delhi Sultanate) ») : on les retire. */
export function cleanName(name: string): string {
  return name.replace(/^\(|\)$/g, "").trim();
}

/** Lit le nom d'une forme RELATION ; null si le motif est inconnu. */
export function parseRelation(name: string): Relation | null {
  const inner = cleanName(name);
  let m = /^(.+?) nominally subject to (.+)$/.exec(inner);
  if (m) return { kind: "nominal", subject: m[1]!, object: m[2]! };
  m = /^(.+?) subject to (.+)$/.exec(inner);
  if (m) return { kind: "vassal", subject: m[1]!, object: m[2]! };
  m = /^Alliance between (.+?) and (.+)$/.exec(inner);
  if (m) return { kind: "alliance", subject: m[1]!, object: m[2]! };
  m = /^Personal union of (.+?) with (.+)$/.exec(inner);
  if (m) return { kind: "union", subject: m[1]!, object: m[2]! };
  return null;
}

interface Period {
  from: number;
  to: number;
  control: Control;
  overlord: string | null;
  overlordName: string | null;
}

/**
 * Découpe l'intervalle d'une forme selon les périodes de suzeraineté qui le recouvrent :
 * les années couvertes prennent le contrôle de la période, les autres restent `direct`.
 * Périodes supposées disjointes (une suzeraineté à la fois dans Cliopatria).
 */
export function splitByPeriods(from: number, to: number, periods: readonly Period[]): Period[] {
  const overlapping = periods
    .filter((p) => p.from <= to && p.to >= from)
    .sort((a, b) => a.from - b.from);
  const out: Period[] = [];
  let cursor = from;
  for (const p of overlapping) {
    const start = Math.max(p.from, cursor);
    const end = Math.min(p.to, to);
    if (start > end) continue;
    if (start > cursor)
      out.push({
        from: cursor,
        to: start - 1,
        control: "direct",
        overlord: null,
        overlordName: null,
      });
    out.push({ ...p, from: start, to: end });
    cursor = end + 1;
  }
  if (cursor <= to)
    out.push({ from: cursor, to, control: "direct", overlord: null, overlordName: null });
  return out;
}

/**
 * Sélectionne les formes des dynasties suivies et leur applique les suzerainetés.
 * `slugByWikidata` : identifiant Wikidata (canonique ou rattaché) → slug.
 * `minYear` : les formes finies avant cette année sont ignorées (période de l'atlas).
 */
export function buildTerritories(
  features: readonly ClioFeature[],
  slugByWikidata: ReadonlyMap<string, string>,
  minYear: number,
): { territories: Territory[]; ignoredRelations: string[] } {
  const polities = features.filter((f) => f.properties.Type === "POLITY");
  const slugByName = new Map<string, string>();
  for (const f of polities) {
    const slug = slugByWikidata.get(f.properties.Wikidata);
    if (slug) slugByName.set(cleanName(f.properties.Name), slug);
  }

  const periodsBySlug = new Map<string, Period[]>();
  const ignoredRelations = new Set<string>();
  for (const f of features) {
    if (f.properties.Type !== "RELATION") continue;
    const relation = parseRelation(f.properties.Name);
    if (!relation) {
      ignoredRelations.add(f.properties.Name);
      continue;
    }
    if (relation.kind !== "nominal" && relation.kind !== "vassal") continue;
    const slug = slugByName.get(relation.subject);
    if (!slug) continue;
    const list = periodsBySlug.get(slug) ?? [];
    list.push({
      from: f.properties.FromYear,
      to: f.properties.ToYear,
      control: relation.kind,
      overlord: slugByName.get(relation.object) ?? null,
      overlordName: relation.object,
    });
    periodsBySlug.set(slug, list);
  }

  const territories: Territory[] = [];
  for (const f of polities) {
    const slug = slugByWikidata.get(f.properties.Wikidata);
    if (!slug || !f.geometry || f.properties.ToYear < minYear) continue;
    for (const part of splitByPeriods(
      f.properties.FromYear,
      f.properties.ToYear,
      periodsBySlug.get(slug) ?? [],
    ))
      territories.push({
        type: "Feature",
        properties: { slug, ...part, ref: f.properties.Name },
        geometry: f.geometry,
      });
  }
  territories.sort(
    (a, b) =>
      a.properties.slug.localeCompare(b.properties.slug) || a.properties.from - b.properties.from,
  );
  return { territories, ignoredRelations: [...ignoredRelations].sort() };
}
