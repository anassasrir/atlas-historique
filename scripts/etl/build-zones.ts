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
import { etlAtlases, inAtlas } from "./lib/atlases";
import { computeZones, type Area, type DatedShape, type Zone, type ZoneSeat } from "./geo/zones";
import type { PolityPoint } from "./points";

const read = (path: string) => JSON.parse(readFileSync(path, "utf8"));

const points = read("data/build/polity-points.json") as PolityPoint[];
const spheres = new Map(
  (read("data/build/polities.json") as { slug: string; spheres: string[] }[]).map((p) => [
    p.slug,
    p.spheres,
  ]),
);
type Feature = { properties: { slug: string; from: number; to: number }; geometry: Area };
const territories = read("data/build/territories.geojson").features as Feature[];
const toShape = (f: Feature): DatedShape => ({
  from: f.properties.from,
  to: f.properties.to,
  geometry: f.geometry,
});
const landPath = "data/raw/natural-earth/ne_50m_land.geojson";
if (!existsSync(landPath)) throw new Error(`${landPath} absent : lancer d'abord etl:export-map`);
const land = (read(landPath).features as { geometry: Area }[]).map((f) => f.geometry);

/**
 * Chaque siège est calculé dans le premier atlas construit qui le contient, contre les formes de
 * cet atlas : ses territoires et ses voisins (déjà simplifiés et découpés). Les formes d'un autre
 * atlas, comme les empires coloniaux du monde entier à pleine résolution, n'y entrent pas : une
 * zone ne couvre aucune forme connue de la carte où elle est dessinée, sauf `over_claims`.
 */
const done = new Set<string>();
const zones: Zone[] = [];
const db = await createPglite();
for (const { atlas } of etlAtlases()) {
  // Atlas mondial : il reprend les zones calculées dans les atlas régionaux, contre leurs formes.
  if (atlas.spheres.length === 0) continue;
  const seats: ZoneSeat[] = points.flatMap((p) =>
    p.radiusKm && !done.has(p.slug) && inAtlas(spheres.get(p.slug), atlas)
      ? [
          {
            slug: p.slug,
            lon: p.lon,
            lat: p.lat,
            from: p.from,
            to: p.to,
            radiusKm: p.radiusKm,
            overClaims: p.overClaims,
          },
        ]
      : [],
  );
  if (seats.length === 0) continue;
  for (const seat of seats) done.add(seat.slug);
  const shapes = [
    ...territories.filter((t) => inAtlas(spheres.get(t.properties.slug), atlas)),
    ...(read(`data/build/neighbours.${atlas.slug}.geojson`).features as Feature[]),
  ].map(toShape);
  zones.push(...(await computeZones(db, seats, shapes, land)));
}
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
  `${zones.length} zones reconstituées pour ${new Set(zones.map((z) => z.slug)).size} dynasties (${done.size} sièges) → data/build/zones.geojson.`,
);
