/**
 * Données statiques de la carte (étape 3) : territoires et fond de carte allégés pour le navigateur.
 * Voir docs/specs/2026-12-11-carte.md (GeoJSON statique plutôt que PMTiles).
 */
import polylabel from "polylabel";
import type { Localized } from "../../../src/db/schema";
import { POLITY_PALETTE, type TerritoryProps } from "../../../src/lib/map-style";
import { sourceLabel, type Source } from "../sources";

type Position = number[];
type Geometry =
  | { type: "Polygon"; coordinates: Position[][] }
  | { type: "MultiPolygon"; coordinates: Position[][][] };

interface Feature<P> {
  type: "Feature";
  id?: number;
  properties: P;
  geometry: Geometry;
}

/**
 * Point où écrire le nom d'un territoire (3.6) : pôle d'inaccessibilité de son plus grand polygone
 * (le point intérieur le plus éloigné des bords), et rayon du plus grand cercle inscrit, en degrés.
 * La carte n'écrit le nom que si ce cercle est assez grand au zoom courant.
 */
export function labelPoint(geometry: Geometry): { lx: number; ly: number; lr: number } {
  const polygons = geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
  let best = { lx: 0, ly: 0, lr: -1 };
  for (const rings of polygons) {
    const p = polylabel(rings, 0.05);
    if (p.distance > best.lr) best = { lx: p[0], ly: p[1], lr: p.distance };
  }
  const round = (n: number) => Math.round(n * 100) / 100;
  return { lx: round(best.lx), ly: round(best.ly), lr: round(Math.max(best.lr, 0)) };
}

/** Décimales gardées : 0,001° ≈ 110 m, sous le pixel jusqu'au zoom 8. */
export const MAP_PRECISION = 3;

function roundRing(ring: Position[], digits: number): Position[] {
  const f = 10 ** digits;
  const out: Position[] = [];
  for (const [x = 0, y = 0] of ring) {
    const point = [Math.round(x * f) / f, Math.round(y * f) / f];
    const last = out.at(-1);
    // Deux sommets confondus après arrondi : on n'en garde qu'un.
    if (!last || last[0] !== point[0] || last[1] !== point[1]) out.push(point);
  }
  return out;
}

/** Arrondit les coordonnées et retire les anneaux devenus dégénérés (moins de 4 sommets). */
export function roundGeometry(geometry: Geometry, digits = MAP_PRECISION): Geometry | null {
  const polygon = (rings: Position[][]) =>
    rings.map((r) => roundRing(r, digits)).filter((r) => r.length >= 4);
  if (geometry.type === "Polygon") {
    const rings = polygon(geometry.coordinates);
    return rings.length > 0 ? { type: "Polygon", coordinates: rings } : null;
  }
  const polygons = geometry.coordinates.map(polygon).filter((rings) => rings.length > 0);
  return polygons.length > 0 ? { type: "MultiPolygon", coordinates: polygons } : null;
}

interface BuiltTerritory {
  slug: string;
  from: number;
  to: number;
  control: string;
  overlord: string | null;
  note?: string | null;
  beyondEnd?: number;
  dependency?: string;
}

type Box = [number, number, number, number];

function extend(box: Box | undefined, geometry: Geometry): Box {
  const out: Box = box ?? [Infinity, Infinity, -Infinity, -Infinity];
  const rings = geometry.type === "Polygon" ? geometry.coordinates : geometry.coordinates.flat();
  for (const ring of rings)
    for (const [x = 0, y = 0] of ring) {
      out[0] = Math.min(out[0], x);
      out[1] = Math.min(out[1], y);
      out[2] = Math.max(out[2], x);
      out[3] = Math.max(out[3], y);
    }
  return out;
}

/** Marge autour des emprises : deux dynasties à moins de 3° l'une de l'autre sont voisines. */
const NEAR = 3;

/**
 * Couleur de chaque dynastie (indice dans `POLITY_PALETTE`), stable d'une année à l'autre.
 * Deux dynasties sont en conflit si leurs périodes se recouvrent et leurs emprises se touchent ;
 * on colore par ordre d'apparition en évitant les couleurs des voisines déjà colorées
 * (à défaut, la moins employée parmi elles).
 */
export function assignColors(features: readonly Feature<BuiltTerritory>[]): Map<string, number> {
  return pickColors(spans(features), new Map());
}

type Span = { from: number; to: number; box: Box };

/** Période et emprise de chaque dynastie, toutes formes réunies. */
function spans(features: readonly Feature<{ slug: string; from: number; to: number }>[]) {
  const info = new Map<string, Span>();
  for (const { properties: p, geometry } of features) {
    const current = info.get(p.slug);
    info.set(p.slug, {
      from: Math.min(current?.from ?? p.from, p.from),
      to: Math.max(current?.to ?? p.to, p.to),
      box: extend(current?.box, geometry),
    });
  }
  return info;
}

/** Colore les dynasties de `info` sans couleur dans `colors`, par ordre d'apparition. */
function pickColors(info: Map<string, Span>, colors: Map<string, number>) {
  const order = [...info.entries()]
    .filter(([slug]) => !colors.has(slug))
    .sort(([a, x], [b, y]) => x.from - y.from || a.localeCompare(b));
  for (const [slug, me] of order) {
    const used = new Map<number, number>();
    for (const [other, color] of colors) {
      const o = info.get(other);
      if (!o || o.to < me.from || o.from > me.to) continue;
      const apart =
        o.box[0] > me.box[2] + NEAR ||
        o.box[2] < me.box[0] - NEAR ||
        o.box[1] > me.box[3] + NEAR ||
        o.box[3] < me.box[1] - NEAR;
      if (!apart) used.set(color, (used.get(color) ?? 0) + 1);
    }
    const free = POLITY_PALETTE.findIndex((_, i) => !used.has(i));
    const leastUsed = [...used.entries()].sort((a, b) => a[1] - b[1] || a[0] - b[0])[0]?.[0] ?? 0;
    colors.set(slug, free >= 0 ? free : leastUsed);
  }
  return colors;
}

/**
 * Territoires de `data/build/territories.geojson` → propriétés utiles à la carte, identifiant
 * numérique ; coordonnées à `digits` décimales.
 */
export function mapTerritories(
  features: readonly Feature<BuiltTerritory>[],
  digits = MAP_PRECISION,
) {
  const colors = assignColors(features);
  const out: Feature<TerritoryProps>[] = [];
  for (const { properties: p, geometry } of features) {
    const rounded = roundGeometry(geometry, digits);
    if (!rounded) continue;
    out.push({
      type: "Feature",
      id: out.length,
      properties: {
        slug: p.slug,
        from: p.from,
        to: p.to,
        control: p.control,
        overlord: p.overlord,
        color: colors.get(p.slug) ?? 0,
        ...labelPoint(rounded),
        // Note au survol (formes manuelles) : absente des autres formes pour garder le fichier léger.
        ...(p.note ? { note: p.note } : {}),
        ...(p.beyondEnd !== undefined ? { beyondEnd: p.beyondEnd } : {}),
        ...(p.dependency ? { dependency: p.dependency } : {}),
      },
      geometry: rounded,
    });
  }
  return { type: "FeatureCollection" as const, features: out };
}

/** Zone reconstituée telle que produite par etl:build-zones (scripts/etl/geo/zones.ts). */
export interface BuiltZone {
  slug: string;
  from: number;
  to: number;
}

/**
 * Zones reconstituées (décision 0006) : couleur choisie après celles des territoires, pour
 * différer des dynasties voisines ; nom, dates, sièges et sources repris des repères nommés.
 * `approx` signale à la carte une étendue approximative (contour en pointillés).
 */
export function mapZones(
  zones: readonly Feature<BuiltZone>[],
  points: readonly BuiltPoint[],
  sources: readonly Source[],
  territories: readonly Feature<BuiltTerritory>[],
  /** Noms corrigés des dynasties (comme pour les repères, AV-3-029). */
  names: ReadonlyMap<string, Localized> = new Map(),
) {
  const colors = assignColors(territories);
  const info = spans(territories);
  for (const [slug, span] of spans(zones)) info.set(slug, span);
  pickColors(info, colors);
  const sourceOf = new Map(sources.map((s) => [s.slug, s]));
  const out: Feature<Record<string, unknown>>[] = [];
  for (const { properties: z, geometry } of zones) {
    const rounded = roundGeometry(geometry);
    const own = points.filter((p) => p.slug === z.slug);
    const first = own[0];
    if (!rounded || !first) continue;
    const name = { ...first.name, ...names.get(z.slug) };
    // Sièges actifs pendant la période de la zone ; sans ville nommée, un siège garde sa source.
    const active = own.filter((p) => p.from <= z.to && p.to >= z.from);
    const seats = active.filter((p) => p.place);
    const join = (lang: "fr" | "en" | "ar") => seats.map((p) => p.place![lang]).join(" · ");
    const src = [...new Set(active.flatMap((p) => (p.source ? [p.source] : [])))]
      .map((slug) => sourceOf.get(slug))
      .filter((s): s is Source => !!s)
      .map((s) => sourceLabel(s, "fr"));
    out.push({
      type: "Feature",
      id: out.length,
      properties: {
        slug: z.slug,
        atlas: first.inAtlas,
        fr: name.fr,
        en: name.en,
        ar: name.ar,
        from: z.from,
        to: z.to,
        start: Math.min(...own.map((p) => p.start)),
        end: Math.max(...own.map((p) => p.end)),
        color: colors.get(z.slug) ?? 0,
        approx: true,
        ...(seats.length ? { pfr: join("fr"), pen: join("en"), par: join("ar") } : {}),
        ...(src.length ? { src: src.join(" ; ") } : {}),
      },
      geometry: rounded,
    });
  }
  return { type: "FeatureCollection" as const, features: out };
}

/** Terres Natural Earth sans propriétés. */
export function mapLand(features: readonly Feature<unknown>[]) {
  const out: Feature<Record<string, never>>[] = [];
  for (const { geometry } of features) {
    const rounded = roundGeometry(geometry);
    if (rounded) out.push({ type: "Feature", properties: {}, geometry: rounded });
  }
  return { type: "FeatureCollection" as const, features: out };
}

/** Frontière terrestre de Natural Earth (`admin_0_boundary_lines_land`, vue par défaut). */
interface BorderFeature {
  properties: { FEATURECLA?: string | null } | null;
  geometry: { type: string; coordinates: unknown } | null;
}

/**
 * Frontières actuelles, en repère sous les dynasties (3.6c). Vue par défaut de Natural Earth
 * (contrôle de fait) ; tout ce qui n'est pas une frontière internationale reconnue (contestée,
 * ligne de contrôle, indéfinie) porte `d: 1` et se dessine en pointillés (décision 0005).
 */
export function mapBorders(features: readonly BorderFeature[]) {
  const out: { type: "Feature"; properties: { d?: 1 }; geometry: LineGeometry }[] = [];
  for (const { properties, geometry } of features) {
    if (!geometry) continue;
    const lines =
      geometry.type === "LineString"
        ? [geometry.coordinates as Position[]]
        : geometry.type === "MultiLineString"
          ? (geometry.coordinates as Position[][])
          : [];
    const rounded = lines.map((l) => roundRing(l, MAP_PRECISION)).filter((l) => l.length >= 2);
    if (rounded.length === 0) continue;
    const disputed = !/^International boundary/.test(properties?.FEATURECLA ?? "");
    out.push({
      type: "Feature",
      properties: disputed ? { d: 1 } : {},
      geometry:
        rounded.length === 1
          ? { type: "LineString", coordinates: rounded[0]! }
          : { type: "MultiLineString", coordinates: rounded },
    });
  }
  return { type: "FeatureCollection" as const, features: out };
}

type LineGeometry =
  | { type: "LineString"; coordinates: Position[] }
  | { type: "MultiLineString"; coordinates: Position[][] };

interface BuiltPolity {
  slug: string;
  wikidataId?: string;
  name: { fr?: string; en?: string; ar?: string };
  startYear: number | null;
  endYear: number | null;
}

/** Image Commons telle que produite par etl:fetch-wikipedia (data/build/wikipedia.json). */
export interface BuiltMedia {
  wikidataId: string;
  kind: string;
  url: string;
  author: string | null;
  license: string;
  allowed: boolean;
}

/** Largeur des vignettes d'emblème (pixels) : l'infobulle les affiche à 40 px, écran haute densité compris. */
const EMBLEM_WIDTH = 120;
const MAX_CREDIT = 60;

/** Vignette Commons à la largeur voulue (les vignettes `…/960px-fichier` sont redimensionnables). */
export function emblemThumb(url: string, width = EMBLEM_WIDTH): string {
  return url.replace(/\/\d+px-([^/]+)$/, `/${width}px-$1`);
}

/**
 * Auteur Commons raccourci pour l'infobulle (l'attribution complète reste dans la base). Les
 * mentions « Unknown author » de Commons sont retirées : la carte affiche « auteur inconnu » dans la
 * langue de la page ; ce qui suit (« vectorized by … ») est gardé.
 */
export function shortCredit(author: string | null): string {
  let clean = (author ?? "").replace(/\s+/g, " ").trim();
  if (/^unknown\b/i.test(clean)) {
    const rest = /[,;]\s*(.+)$/.exec(clean);
    clean = rest ? rest[1]!.trim() : "";
  }
  return clean.length > MAX_CREDIT ? `${clean.slice(0, MAX_CREDIT - 1).trimEnd()}…` : clean;
}

/**
 * Index des dynasties pour la légende et le survol : nom FR/EN/AR, dates et, si Commons en a un
 * (armoiries, à défaut drapeau ; images autorisées seulement), emblème avec auteur et licence.
 */
export function mapPolities(polities: readonly BuiltPolity[], media: readonly BuiltMedia[] = []) {
  const emblems = new Map(
    media.filter((m) => m.kind === "embleme" && m.allowed).map((m) => [m.wikidataId, m]),
  );
  return Object.fromEntries(
    polities.map((p) => {
      const e = p.wikidataId ? emblems.get(p.wikidataId) : undefined;
      return [
        p.slug,
        {
          // Libellés Wikidata souvent sans majuscule (« royaume de Koush ») : listes et fils d'Ariane.
          name: Object.fromEntries(
            Object.entries(p.name).map(([lang, text]) => [lang, text && capitalized(text)]),
          ),
          start: p.startYear,
          end: p.endYear,
          ...(e
            ? {
                emblem: {
                  src: emblemThumb(e.url),
                  author: shortCredit(e.author),
                  license: e.license,
                },
              }
            : {}),
        },
      ];
    }),
  );
}

export interface NeighbourProps {
  name: string;
  fr: string;
  en: string;
  ar: string;
  from: number;
  to: number;
  start: number;
  end: number;
}

/** Voisins d'un siècle pour la carte : coordonnées au centième de degré (contexte seulement). */
export function mapNeighbours(features: readonly Feature<NeighbourProps>[]) {
  const out: Feature<Omit<NeighbourProps, "name">>[] = [];
  for (const { properties: p, geometry } of features) {
    const rounded = roundGeometry(geometry, 2);
    if (!rounded) continue;
    const { name: _name, ...props } = p;
    void _name;
    out.push({
      type: "Feature",
      properties: { ...props, ...labelPoint(rounded) },
      geometry: rounded,
    });
  }
  return { type: "FeatureCollection" as const, features: out };
}

/** Repère nommé tel que produit par etl:build-neighbours (scripts/etl/points.ts). */
export interface BuiltPoint {
  slug: string;
  lon: number;
  lat: number;
  inAtlas: boolean;
  start: number;
  end: number;
  from: number;
  to: number;
  name: { fr: string; en: string; ar: string };
  place?: { fr: string; en: string; ar: string } | null;
  source?: string | null;
}

/** Nom de lieu de Wikidata avec sa majuscule (« parc archéologique de San Agustín »). */
const capitalized = (text: string) => text.charAt(0).toLocaleUpperCase() + text.slice(1);

/**
 * Repères nommés : un point par royaume sans forme connue (ou par siège attesté), mêmes propriétés
 * que les voisins, plus le siège (`pfr`, `pen`, `par`) et la source (`src`), à plat pour MapLibre.
 */
/**
 * Repères nommés en GeoJSON. `names` : nom de la dynastie de l'atlas (corrigé par overrides.yaml),
 * à la place du libellé Wikidata de l'entité du repère (« Tazeroualt » → « Émirat d'Iligh
 * (Tazeroualt) ») ; le siège n'est pas répété quand il porte le nom de l'entité (Dila).
 */
export function mapPoints(
  points: readonly BuiltPoint[],
  sources: readonly Source[] = [],
  names: ReadonlyMap<string, Localized> = new Map(),
) {
  const sourceOf = new Map(sources.map((s) => [s.slug, s]));
  return {
    type: "FeatureCollection" as const,
    features: points.map((p) => {
      const source = p.source ? sourceOf.get(p.source) : undefined;
      if (p.source && !source)
        throw new Error(`Repère ${p.slug} : source inconnue « ${p.source} »`);
      const name = { ...p.name, ...names.get(p.slug) };
      const place = p.place && p.place.fr !== p.name.fr ? p.place : undefined;
      return {
        type: "Feature" as const,
        properties: {
          slug: p.slug,
          atlas: p.inAtlas,
          fr: name.fr,
          en: name.en,
          ar: name.ar,
          from: p.from,
          to: p.to,
          start: p.start,
          end: p.end,
          ...(place
            ? { pfr: capitalized(place.fr), pen: capitalized(place.en), par: place.ar }
            : {}),
          ...(source ? { src: sourceLabel(source, "fr") } : {}),
        },
        geometry: { type: "Point" as const, coordinates: [p.lon, p.lat] },
      };
    }),
  };
}
