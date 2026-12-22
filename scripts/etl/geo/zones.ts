/**
 * Zones reconstituées (décision 0006) : étendue approximative des dynasties sans forme connue,
 * calculée autour de leurs sièges attestés (data/curated/polity-points.csv, colonne radius_km).
 *
 * Pour chaque siège et chaque période où rien ne change autour de lui :
 *   cercle du rayon saisi ∩ terres
 *   ∩ cellule de Voronoï du siège parmi les sièges des autres dynasties actifs (limite à mi-chemin)
 *   − formes connues de la même période (Cliopatria : dynasties de l'atlas et voisins), sauf pour
 *     une nation restée maîtresse de son pays sous une simple revendication (`overClaims`).
 * Les zones d'une même dynastie sont réunies. Aucune limite n'est tracée à la main.
 */
import type { PGlite } from "@electric-sql/pglite";
import type { MultiPolygonGeometry, PolygonGeometry } from "./types";

/** Géométrie surfacique (formes, terres, zones). */
export type Area = PolygonGeometry | MultiPolygonGeometry;

export interface ZoneSeat {
  slug: string;
  lon: number;
  lat: number;
  from: number;
  to: number;
  radiusKm: number;
  /** Zone gardée entière sur les formes connues : territoire revendiqué, pas tenu. */
  overClaims?: boolean;
}

export interface DatedShape {
  from: number;
  to: number;
  geometry: Area;
}

export interface Zone {
  slug: string;
  from: number;
  to: number;
  geometry: Area;
}

/** Degrés de latitude par kilomètre (approximation suffisante pour un tri par emprise). */
const DEG_PER_KM = 1 / 111;

/** Emprise [ouest, sud, est, nord] d'une géométrie GeoJSON. */
export function extent(geometry: Area): [number, number, number, number] {
  const box: [number, number, number, number] = [Infinity, Infinity, -Infinity, -Infinity];
  const walk = (c: unknown): void => {
    if (typeof (c as number[])[0] === "number") {
      const [x, y] = c as number[];
      box[0] = Math.min(box[0], x!);
      box[1] = Math.min(box[1], y!);
      box[2] = Math.max(box[2], x!);
      box[3] = Math.max(box[3], y!);
    } else for (const part of c as unknown[]) walk(part);
  };
  walk(geometry.coordinates);
  return box;
}

/** Emprise du cercle d'un siège (marge d'un degré en longitude pour les hautes latitudes). */
export function seatExtent(seat: ZoneSeat): [number, number, number, number] {
  const d = seat.radiusKm * DEG_PER_KM;
  const dx = d / Math.max(0.2, Math.cos((seat.lat * Math.PI) / 180));
  return [seat.lon - dx, seat.lat - d, seat.lon + dx, seat.lat + d];
}

/** Distance approchée entre deux sièges (km) : un degré de longitude raccourcit avec la latitude. */
export function seatDistance(a: ZoneSeat, b: ZoneSeat): number {
  const shrink = Math.cos((((a.lat + b.lat) / 2) * Math.PI) / 180);
  return Math.hypot((a.lon - b.lon) * shrink, a.lat - b.lat) / DEG_PER_KM;
}

const overlaps = (a: number[], b: number[]) =>
  a[0]! <= b[2]! && b[0]! <= a[2]! && a[1]! <= b[3]! && b[1]! <= a[3]!;

/**
 * Périodes d'un siège où les formes et les sièges voisins ne changent pas : bornes du siège,
 * début et lendemain de fin de chaque forme ou siège qui le touche.
 */
export function periods(
  seat: ZoneSeat,
  shapes: readonly { from: number; to: number }[],
  seats: readonly ZoneSeat[],
): [number, number][] {
  const cuts = new Set([seat.from, seat.to + 1]);
  for (const s of [...shapes, ...seats])
    for (const y of [s.from, s.to + 1]) if (y > seat.from && y <= seat.to) cuts.add(y);
  const sorted = [...cuts].sort((a, b) => a - b);
  return sorted.slice(0, -1).map((from, i) => [from, sorted[i + 1]! - 1]);
}

/** Zones des sièges, en SQL PostGIS (PGlite). `land` : terres Natural Earth. */
export async function computeZones(
  db: PGlite,
  seats: readonly ZoneSeat[],
  shapes: readonly DatedShape[],
  land: readonly Area[],
): Promise<Zone[]> {
  // Formes et terres chargées une fois (tables temporaires), désignées ensuite par leur numéro.
  await db.exec(`
    CREATE EXTENSION IF NOT EXISTS postgis;
    CREATE TEMP TABLE IF NOT EXISTS zone_land (id int PRIMARY KEY, geom geometry);
    CREATE TEMP TABLE IF NOT EXISTS zone_shape (id int PRIMARY KEY, geom geometry);
    TRUNCATE zone_land; TRUNCATE zone_shape;`);
  const boxes = seats.map(seatExtent);
  const touches = (g: Area) => boxes.some((b) => overlaps(extent(g), b));
  const landIds = new Map<Area, number>();
  for (const g of land.filter(touches)) {
    landIds.set(g, landIds.size);
    await db.query(
      "INSERT INTO zone_land VALUES ($1, ST_MakeValid(ST_SetSRID(ST_GeomFromGeoJSON($2), 4326)))",
      [landIds.size - 1, JSON.stringify(g)],
    );
  }
  const shapeIds = new Map<DatedShape, number>();
  for (const s of shapes) {
    if (!seats.some((seat) => s.from <= seat.to && s.to >= seat.from) || !touches(s.geometry))
      continue;
    shapeIds.set(s, shapeIds.size);
    await db.query(
      "INSERT INTO zone_shape VALUES ($1, ST_MakeValid(ST_SetSRID(ST_GeomFromGeoJSON($2), 4326)))",
      [shapeIds.size - 1, JSON.stringify(s.geometry)],
    );
  }

  const zones: Zone[] = [];
  for (const seat of seats) {
    const box = seatExtent(seat);
    const near = [...shapeIds.keys()].filter(
      (s) =>
        !seat.overClaims &&
        s.from <= seat.to &&
        s.to >= seat.from &&
        overlaps(extent(s.geometry), box),
    );
    const others = seats.filter(
      (o) =>
        o.slug !== seat.slug &&
        o.from <= seat.to &&
        o.to >= seat.from &&
        seatDistance(o, seat) < seat.radiusKm + o.radiusKm,
    );
    const lands = [...landIds].filter(([g]) => overlaps(extent(g), box)).map(([, id]) => id);
    if (lands.length === 0) continue;
    for (const [from, to] of periods(seat, near, others)) {
      const rivals = others.filter((o) => o.from <= from && o.to >= from);
      const known = near.filter((s) => s.from <= from && s.to >= from).map((s) => shapeIds.get(s)!);
      const { rows } = await db.query<{ g: string | null }>(
        `WITH seat AS (SELECT ST_SetSRID(ST_MakePoint($1, $2), 4326) AS p),
         rivals AS (SELECT ST_SetSRID(ST_MakePoint(x, y), 4326) AS p
                    FROM unnest($4::float8[], $5::float8[]) AS r(x, y)),
         -- Terres découpées d'abord à l'emprise du cercle : le contour entier de l'Eurasie est lent.
         circle AS (SELECT ST_Buffer(p::geography, $3, 32)::geometry AS b FROM seat),
         -- Unions sur une grille de 0,0001° (10 m) : sans elle, GEOS peut ne jamais finir l'union des
         -- mêmes formes prises dans un autre ordre (royaume de Gugé, 1230). Pas de grille pour les
         -- intersections et différences : elle y ralentit fortement les grandes zones (Tehuelches).
         disk AS (SELECT ST_Intersection(b,
                    (SELECT ST_UnaryUnion(ST_Collect(ST_MakeValid(ST_ClipByBox2D(geom,
                       ST_Expand(ST_Envelope(b), 0.1)::box2d))), 0.0001)
                     FROM zone_land WHERE id = ANY($6::int[])), 0.0001) AS g FROM circle),
         -- Cellule de Voronoï du siège : à mi-chemin des sièges des autres dynasties.
         cell AS (SELECT CASE WHEN (SELECT count(*) FROM rivals) = 0 THEN NULL ELSE (
                    SELECT (d).geom FROM (
                      SELECT ST_Dump(ST_VoronoiPolygons(
                        ST_Collect(ARRAY(SELECT p FROM seat UNION ALL SELECT p FROM rivals)),
                        0, ST_Expand((SELECT p FROM seat), 30))) AS d) AS v
                    WHERE ST_Contains((d).geom, (SELECT p FROM seat))) END AS g),
         -- Formes connues de la période, élargies de 2 km pour éviter les liserés.
         -- Découpées d'abord à l'emprise du disque : un empire colonial entier ne pèse plus rien.
         known AS (SELECT ST_Buffer(ST_UnaryUnion(ST_Collect(ST_MakeValid(ST_ClipByBox2D(geom,
                     (SELECT ST_Expand(ST_Envelope(g), 0.1)::box2d FROM disk)))), 0.0001), 0.02) AS g
                   FROM zone_shape WHERE id = ANY($7::int[])),
         zone AS (SELECT COALESCE(ST_Intersection(disk.g, cell.g), disk.g) AS g
                  FROM disk, cell),
         cut AS (SELECT CASE WHEN known.g IS NULL OR NOT ST_Intersects(zone.g, known.g) THEN zone.g
                             ELSE ST_Difference(zone.g, known.g) END AS g FROM zone, known)
         SELECT ST_AsGeoJSON(ST_ReducePrecision(ST_CollectionExtract(
                  ST_MakeValid(ST_SimplifyPreserveTopology(g, 0.01)), 3), 0.001)) AS g
         FROM cut`,
        [
          seat.lon,
          seat.lat,
          seat.radiusKm * 1000,
          rivals.map((r) => r.lon),
          rivals.map((r) => r.lat),
          lands,
          known,
        ],
      );
      const g = rows[0]?.g;
      if (!g) continue;
      const geometry = JSON.parse(g) as Area;
      if (geometry.coordinates.length === 0) continue;
      zones.push({ slug: seat.slug, from, to, geometry });
    }
  }
  return mergeZones(db, zones);
}

/**
 * Réunit les zones d'une même dynastie : une forme par dynastie et par période, en découpant
 * aux bornes de chacune de ses zones.
 */
async function mergeZones(db: PGlite, zones: readonly Zone[]): Promise<Zone[]> {
  const out: Zone[] = [];
  for (const slug of [...new Set(zones.map((z) => z.slug))]) {
    const own = zones.filter((z) => z.slug === slug);
    const cuts = [...new Set(own.flatMap((z) => [z.from, z.to + 1]))].sort((a, b) => a - b);
    let previous: Zone | null = null;
    for (const [i, from] of cuts.slice(0, -1).entries()) {
      const to = cuts[i + 1]! - 1;
      const parts = own.filter((z) => z.from <= from && z.to >= from);
      if (parts.length === 0) {
        previous = null;
        continue;
      }
      // Une seule partie : forme déjà réduite par le calcul, rien à unir (et PostGIS peut se
      // bloquer sur l'union d'une forme seule, royaume de Gugé en 1518).
      const geometry =
        parts.length === 1
          ? parts[0]!.geometry
          : (JSON.parse(
              (
                await db.query<{ g: string }>(
                  `SELECT ST_AsGeoJSON(ST_ReducePrecision(ST_UnaryUnion(ST_Collect(ARRAY[${parts
                    .map((p) => `ST_GeomFromGeoJSON('${JSON.stringify(p.geometry)}')`)
                    .join(",")}]), 0.0001), 0.001)) AS g`,
                )
              ).rows[0]!.g,
            ) as Area);
      // Même forme que la période précédente (au sens géométrique) : on prolonge.
      const same =
        previous !== null &&
        (
          await db.query<{ same: boolean }>(
            "SELECT ST_Equals(ST_GeomFromGeoJSON($1), ST_GeomFromGeoJSON($2)) AS same",
            [JSON.stringify(previous.geometry), JSON.stringify(geometry)],
          )
        ).rows[0]!.same;
      if (previous && same) previous.to = to;
      else {
        previous = { slug, from, to, geometry };
        out.push(previous);
      }
    }
  }
  return out;
}
