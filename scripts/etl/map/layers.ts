/**
 * Calques de la carte (étape 3.4), un fichier par langue (`public/atlas/musulman/layers.<langue>.json`) :
 * batailles et sièges du graphe Wikidata, capitales des dynasties, monuments choisis à la main et
 * routes commerciales tracées à la main.
 */
import type { Localized } from "../../../src/db/schema";
import type {
  BattleKind,
  BattleRecord,
  CityRecord,
  FamousDomain,
  FigureRecord,
  LayersData,
  MonumentRecord,
  RouteRecord,
} from "../../../src/lib/map-layers";
import { sourceLabel, type Source } from "../sources";
import type { TradeRoute } from "../trade-routes";
import { smoothPath } from "./curve";
import { fallbacks, type Locale } from "./details";
import type { FigureLink } from "./figures";

/** Belligérants nommés sous une bataille. */
export const SIDES_MAX = 3;

interface LayerEntity {
  wikidataId: string;
  kind: string;
  subtype: string;
  category?: string;
  slug: string;
  name: Localized;
  startYear: number | null;
  startPrecision?: string;
  endYear?: number | null;
  location: [number, number] | null;
  wikipedia?: Partial<Record<Locale, string>>;
  roles?: Localized[];
  place?: string;
  notability?: number;
  famous?: FamousDomain;
}

export interface LayersInput {
  graph: {
    entities: LayerEntity[];
    relations: {
      subject: string;
      predicate: string;
      object: string;
      startYear: number | null;
      endYear: number | null;
    }[];
  };
  polities: {
    wikidataId: string;
    slug: string;
    name: Localized;
    startYear: number | null;
    endYear: number | null;
  }[];
  participants: { events: Record<string, string[]>; names: Record<string, Localized> };
  routes: readonly TradeRoute[];
  sources: readonly Source[];
  /** Dernière année de l'atlas : fin des capitales encore en place. */
  maxYear: number;
  /** Personnages situés dans l'atlas (map/figures.ts) : dynastie liée et années d'affichage. */
  figureLinks?: ReadonlyMap<string, FigureLink>;
}

const KIND: Record<string, BattleKind> = { bataille: "b", siege: "s", bataille_navale: "n" };
/** Trois décimales (une centaine de mètres) : assez pour un repère. */
const round = ([lon, lat]: [number, number]): [number, number] => [
  Math.round(lon * 1000) / 1000,
  Math.round(lat * 1000) / 1000,
];

export function mapLayers(input: LayersInput, locale: Locale): LayersData {
  const pick = <T>(values: Partial<Record<Locale, T>> | undefined) =>
    values &&
    fallbacks(locale)
      .map((l) => [l, values[l]] as const)
      .find(([, v]) => v);
  const name = (n: Localized | undefined) => pick(n)?.[1] as string | undefined;
  const capitalize = (text: string) => text.charAt(0).toLocaleUpperCase(locale) + text.slice(1);
  const wiki = (e: LayerEntity) => {
    const found = pick(e.wikipedia);
    return found
      ? `https://${found[0]}.wikipedia.org/wiki/${encodeURIComponent(found[1]!.replaceAll(" ", "_"))}`
      : undefined;
  };
  const byId = new Map(input.graph.entities.map((e) => [e.wikidataId, e]));
  const polityOf = new Map(input.polities.map((p) => [p.wikidataId, p]));
  const placeOf = new Map<string, string>();
  // Dynasties belligérantes de l'atlas : repli quand Wikidata ne nomme pas les belligérants (P710).
  const atlasSides = new Map<string, string[]>();
  for (const r of input.graph.relations) {
    if (r.predicate === "located_in" && !placeOf.has(r.subject)) placeOf.set(r.subject, r.object);
    if (r.predicate === "participant" && polityOf.has(r.subject))
      atlasSides.set(r.object, [...(atlasSides.get(r.object) ?? []), r.subject]);
  }

  const battles: BattleRecord[] = [];
  for (const e of input.graph.entities) {
    const k = KIND[e.subtype];
    const n = name(e.name);
    if (e.kind !== "event" || !k || e.startYear === null || !e.location || !n) continue;
    // Dynasties de l'atlas d'abord (Hattin : les Ayyoubides avant les États latins), puis les
    // autres belligérants de Wikidata, sans doublon.
    const ids = [
      ...new Set([
        ...(atlasSides.get(e.wikidataId) ?? []),
        ...(input.participants.events[e.wikidataId] ?? []),
      ]),
    ];
    const sides = [
      ...new Set(
        ids
          .map(
            (id) =>
              name(polityOf.get(id)?.name) ??
              name(input.participants.names[id]) ??
              name(byId.get(id)?.name),
          )
          .filter((s): s is string => !!s)
          .map(capitalize),
      ),
    ];
    const place = placeOf.get(e.wikidataId);
    const placeName = place ? name(byId.get(place)?.name) : undefined;
    const w = wiki(e);
    battles.push({
      id: e.slug,
      k,
      y: e.startYear,
      at: round(e.location),
      n: capitalize(n),
      ...(sides.length > 0
        ? {
            sides: sides.slice(0, SIDES_MAX).join(" · ") + (sides.length > SIDES_MAX ? " …" : ""),
          }
        : {}),
      ...(placeName ? { place: capitalize(placeName) } : {}),
      ...(w ? { w } : {}),
    });
  }
  battles.sort((a, b) => a.y - b.y || a.id.localeCompare(b.id));

  // Capitales : périodes de la relation, à défaut celles de la dynastie.
  const spans = new Map<string, [string, number, number][]>();
  for (const r of input.graph.relations) {
    const polity = polityOf.get(r.object);
    if (r.predicate !== "capital_of" || !polity) continue;
    const stated = r.startYear ?? polity.startYear;
    // Jamais avant la fondation de la ville (P571), quand Wikidata la donne.
    const founded = byId.get(r.subject)?.startYear ?? null;
    const from = stated === null ? null : Math.max(stated, founded ?? stated);
    const to = r.endYear ?? polity.endYear ?? input.maxYear;
    if (from === null || to < from) continue;
    const list = spans.get(r.subject) ?? [];
    list.push([polity.slug, from, to]);
    spans.set(r.subject, list);
  }
  const cities: CityRecord[] = [];
  for (const [id, c] of spans) {
    const e = byId.get(id);
    const n = e && name(e.name);
    if (!e?.location || !n) continue;
    const w = wiki(e);
    cities.push({
      id: e.slug,
      at: round(e.location),
      n: capitalize(n),
      c: c.sort((a, b) => a[1] - b[1]),
      ...(w ? { w } : {}),
    });
  }
  cities.sort((a, b) => a.id.localeCompare(b.id));

  const monuments: MonumentRecord[] = input.graph.entities
    .filter((e) => e.subtype === "monument" && e.location && e.startYear !== null)
    .map((e) => {
      const w = wiki(e);
      return {
        id: e.slug,
        at: round(e.location!),
        n: capitalize(name(e.name) ?? e.slug),
        k: e.category ?? "monument",
        y: e.startYear!,
        ...(e.startPrecision && e.startPrecision !== "year" ? { circa: true as const } : {}),
        ...(w ? { w } : {}),
      };
    })
    .sort((a, b) => a.y - b.y);

  const sourceOf = new Map(input.sources.map((s) => [s.slug, s]));
  const routes: RouteRecord[] = input.routes.map((r) => ({
    id: r.slug,
    kind: r.kind,
    from: r.from,
    to: r.to,
    n: r.name[locale],
    // Tracé courbe (spline par les étapes) plutôt que des segments droits.
    path: smoothPath(r.path),
    stops: r.stops.map((s) => s.name[locale]),
    goods: r.goods,
    src: r.sources.map((slug) => sourceLabel(sourceOf.get(slug)!, locale)),
  }));

  const figures: FigureRecord[] = [];
  for (const e of input.graph.entities) {
    const link = input.figureLinks?.get(e.wikidataId);
    const n = name(e.name);
    if (e.notability === undefined || !link || !e.location || !n) continue;
    const roles = (e.roles ?? []).map(name).filter((r): r is string => !!r);
    const placeName = e.place ? name(byId.get(e.place)?.name) : undefined;
    const w = wiki(e);
    figures.push({
      id: e.slug,
      at: round(e.location),
      n: capitalize(n),
      from: link.from,
      to: link.to,
      life: [e.startYear, e.endYear ?? null],
      ...(link.slug ? { d: link.slug } : {}),
      r: e.notability ?? 0,
      ...(roles.length > 0 ? { role: roles.join(", ") } : {}),
      ...(placeName ? { p: capitalize(placeName) } : {}),
      ...(w ? { w } : {}),
      ...(e.famous ? { f: e.famous } : {}),
    });
  }
  // Les plus connus d'abord : la carte les dessine au-dessus et garde leur nom.
  figures.sort((a, b) => b.r - a.r || a.id.localeCompare(b.id));

  return { battles, cities, monuments, routes, figures };
}
