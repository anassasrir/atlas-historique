/**
 * Part d'un atlas dans les données construites (plan 2026-12-18) : dynasties, territoires et
 * entités du graphe dont une sphère est celle de l'atlas. Les repères des dynasties d'un autre
 * atlas restent sur la carte, en voisins (gris).
 */
import type { Atlas } from "../../../src/atlases/config";
import { inExtent, type Extent } from "../../../src/lib/map-extent";
import { inAtlas, inRegion, type Box } from "../lib/atlases";

interface Scoped {
  slug: string;
  spheres?: readonly string[];
  /** Année de conversion par religion : début de l'État dans l'atlas de cette religion. */
  religionSince?: Partial<Record<string, number>>;
  /** Dernière année dans l'atlas de cette religion. */
  religionUntil?: Partial<Record<string, number>>;
}
interface GraphLike<E, R> {
  entities: readonly E[];
  relations: readonly R[];
}

export function scopeAtlas<
  P extends Scoped & { wikidataId?: string },
  T extends { properties: { slug: string; from: number; to: number } },
  E extends {
    wikidataId: string;
    spheres?: readonly string[];
    kind?: string;
    subtype?: string;
    startYear?: number | null;
    endYear?: number | null;
    location?: readonly number[] | null;
  },
  R extends { subject: string; object: string },
  Pt extends { slug: string; inAtlas: boolean; from: number; to: number },
>(
  atlas: Atlas,
  data: {
    polities: readonly P[];
    territories: readonly T[];
    graph: GraphLike<E, R>;
    points: readonly Pt[];
  },
  /**
   * Cadre de l'atlas (réglage `clip`) : une bataille liée à une dynastie n'y figure que si elle
   * a eu lieu dans ce cadre. Sans cadre : sphères seules.
   */
  region?: Box,
  /** Parties du cadre hors de l'atlas (réglage `outside`). */
  outside: readonly Box[] = [],
) {
  const polities = data.polities.filter((p) => inAtlas(p.spheres, atlas));
  const slugs = new Set(polities.map((p) => p.slug));
  // Atlas d'une religion : un État converti n'y entre qu'à l'année de sa conversion.
  const start = new Map(
    polities.flatMap((p) => {
      const years = atlas.spheres.flatMap((s) => p.religionSince?.[s] ?? []);
      return years.length > 0 ? [[p.slug, Math.max(atlas.minYear, Math.min(...years))]] : [];
    }),
  );
  const startOf = (slug: string) => start.get(slug) ?? atlas.minYear;
  const end = new Map(
    polities.flatMap((p) => {
      const years = atlas.spheres.flatMap((s) => p.religionUntil?.[s] ?? []);
      return years.length > 0 ? [[p.slug, Math.max(...years)]] : [];
    }),
  );
  const endOf = (slug: string) => end.get(slug) ?? Infinity;
  const registry = new Set(data.polities.map((p) => p.slug));
  const allPolityIds = new Set(data.polities.flatMap((p) => (p.wikidataId ? [p.wikidataId] : [])));
  // Événements et personnages finis avant le début de l'atlas écartés : le pipeline commence à
  // l'atlas le plus ancien (250), une bataille de 256 n'a pas sa place dans l'atlas européen.
  const inPeriod = (e: E) =>
    e.kind === "place" ||
    ((e.kind === "event" ? e.startYear : e.endYear) ?? atlas.minYear) >= atlas.minYear;
  // Bataille : sphère de l'atlas et lieu dans son cadre. L'Empire britannique est dans l'atlas
  // européen, ses batailles en Inde n'y sont pas. De même pour un monument : le Mont-Cassin, où
  // des Américains ont combattu, n'est pas dans l'atlas des Amériques.
  const placed = (e: E) =>
    inAtlas(e.spheres, atlas) &&
    ((e.kind !== "event" && e.subtype !== "monument") ||
      !region ||
      !e.location ||
      !e.spheres?.length ||
      inRegion(e.location, region, outside));
  const entities = data.graph.entities.filter((e) => placed(e) && inPeriod(e));
  const kept = new Set(entities.map((e) => e.wikidataId));
  // Relation gardée si ses deux bouts sont connus : entité de l'atlas ou dynastie (de tout atlas,
  // pour nommer les belligérants d'une bataille).
  const known = (id: string) => kept.has(id) || allPolityIds.has(id);
  return {
    polities,
    // Suzerain d'un autre atlas : la mention garderait un slug sans nom ici, elle est retirée.
    // Dates ramenées au début de l'atlas : une forme de l'Ibérie caucasienne commence en 287.
    territories: data.territories
      .filter(
        (t) =>
          slugs.has(t.properties.slug) &&
          t.properties.to >= startOf(t.properties.slug) &&
          t.properties.from <= endOf(t.properties.slug),
      )
      .map((t) => {
        const from = Math.max(t.properties.from, startOf(t.properties.slug));
        const to = Math.min(t.properties.to, endOf(t.properties.slug));
        return from === t.properties.from && to === t.properties.to
          ? t
          : { ...t, properties: { ...t.properties, from, to } };
      })
      .map((t) => {
        const overlord = (t.properties as { overlord?: string | null }).overlord;
        return overlord && !slugs.has(overlord)
          ? { ...t, properties: { ...t.properties, overlord: null } }
          : t;
      }),
    graph: {
      ...data.graph,
      entities,
      relations: data.graph.relations.filter((r) => known(r.subject) && known(r.object)),
    },
    // Repère hors du registre (Maghraouas, Banou Ifren…) : sans sphère, comme une entité.
    points: clampYears(data.points, atlas.minYear).map((p) => ({
      ...p,
      inAtlas: p.inAtlas && (slugs.has(p.slug) || (!registry.has(p.slug) && inAtlas([], atlas))),
    })),
  };
}

/**
 * Dates ramenées au début de l'atlas : le pipeline commence à l'atlas le plus ancien (476), un
 * repère du royaume de l'Aurès (484) ne s'affiche qu'à partir de 610 dans l'atlas musulman.
 */
export function clampYears<T extends { from: number; to: number }>(
  items: readonly T[],
  minYear: number,
): T[] {
  return items
    .filter((i) => i.to >= minYear)
    .map((i) => (i.from >= minYear ? i : { ...i, from: minYear }));
}

/**
 * Repères et zones reconstituées propres à un atlas : ceux des entités qui ont un siège dans sa
 * zone, comme sur la carte. Les autres ne sont pas publiés, pour ne pas alourdir le chargement.
 */
export function inAtlasExtent<
  P extends { slug: string; lon: number; lat: number },
  Z extends { properties: { slug: string } },
>(points: readonly P[], zones: readonly Z[], extent: Extent) {
  const near = points.filter((p) => inExtent([p.lon, p.lat], extent));
  const slugs = new Set(near.map((p) => p.slug));
  return { points: near, zones: zones.filter((z) => slugs.has(z.properties.slug)) };
}
