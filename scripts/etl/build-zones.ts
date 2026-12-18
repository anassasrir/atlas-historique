/**
 * Zones reconstituées (décision 0006) : étendue approximative des dynasties sans forme connue,
 * autour de leurs sièges attestés.
 *
 *   pnpm etl:build-zones   # polity-points.json + territoires + voisins + terres → data/build/zones.geojson
 *
 * À lancer après etl:build-neighbours (repères nommés et voisins). Calcul PostGIS en mémoire
 * (PGlite), détaillé dans scripts/etl/geo/zones.ts.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createPglite } from "../../src/db/pglite";
import { etlAtlases } from "./lib/atlases";
import { computeZones, type Area, type DatedShape, type ZoneSeat } from "./geo/zones";
import type { PolityPoint } from "./points";

const read = (path: string) => JSON.parse(readFileSync(path, "utf8"));

const points = read("data/build/polity-points.json") as PolityPoint[];
const seats: ZoneSeat[] = points.flatMap((p) =>
  p.radiusKm
    ? [{ slug: p.slug, lon: p.lon, lat: p.lat, from: p.from, to: p.to, radiusKm: p.radiusKm }]
    : [],
);
// Voisins de tous les atlas construits : une zone ne couvre aucune forme connue.
const shapes: DatedShape[] = [
  "data/build/territories.geojson",
  ...etlAtlases().map(({ atlas }) => `data/build/neighbours.${atlas.slug}.geojson`),
]
  .flatMap(
    (path) => read(path).features as { properties: { from: number; to: number }; geometry: Area }[],
  )
  .map((f) => ({ from: f.properties.from, to: f.properties.to, geometry: f.geometry }));
const landPath = "data/raw/natural-earth/ne_50m_land.geojson";
if (!existsSync(landPath)) throw new Error(`${landPath} absent : lancer d'abord etl:export-map`);
const land = (read(landPath).features as { geometry: Area }[]).map((f) => f.geometry);

const db = await createPglite();
const zones = await computeZones(db, seats, shapes, land);
await db.close();

writeFileSync(
  "data/build/zones.geojson",
  JSON.stringify({
    type: "FeatureCollection",
    features: zones.map(({ geometry, ...properties }) => ({
      type: "Feature",
      properties,
      geometry,
    })),
  }),
);
console.info(
  `${zones.length} zones reconstituées pour ${new Set(zones.map((z) => z.slug)).size} dynasties (${seats.length} sièges) → data/build/zones.geojson.`,
);
