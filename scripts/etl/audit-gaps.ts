/**
 * Audit des vides de la carte :
 *
 *   pnpm etl:audit-gaps   # public/atlas/** → docs/a-verifier/vides-carte.md
 *
 * Lit les fichiers publiés (territoires, zones, voisins par siècle, terres) : le rapport décrit ce
 * que voit le visiteur. Voir scripts/etl/geo/gaps.ts pour la méthode.
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { blotsAt, landGrid, renderGaps, trackGaps, type Geometry, type Shape } from "./geo/gaps";

/** Zone étudiée : du Sénégal à l'Indonésie, du Sahel aux steppes (ouest, sud, est, nord). */
const AREA: [number, number, number, number] = [-20, -12, 130, 56];
const FIRST = 610;
const STEP = 10;

type Collection<P> = { features: { properties: P; geometry: Geometry }[] };
const read = <P>(path: string) => JSON.parse(readFileSync(path, "utf8")) as Collection<P>;

const base = "public/atlas/musulman";
const polities = JSON.parse(readFileSync(`${base}/polities.json`, "utf8")) as Record<
  string,
  { name: { fr: string } }
>;
const shapes: Shape[] = [
  ...read<{ slug: string; from: number; to: number }>(`${base}/territories.json`).features.map(
    (f) => ({
      geometry: f.geometry,
      from: f.properties.from,
      to: f.properties.to,
      name: polities[f.properties.slug]?.name.fr ?? f.properties.slug,
      atlas: true,
    }),
  ),
  ...read<{ fr: string; from: number; to: number; atlas: boolean }>(
    `${base}/zones.json`,
  ).features.map((f) => ({
    geometry: f.geometry,
    from: f.properties.from,
    to: f.properties.to,
    name: f.properties.fr,
    atlas: f.properties.atlas,
  })),
  ...readdirSync(`${base}/neighbours`).flatMap((file) =>
    read<{ fr: string; from: number; to: number }>(`${base}/neighbours/${file}`).features.map(
      (f) => ({
        geometry: f.geometry,
        from: f.properties.from,
        to: f.properties.to,
        name: `${f.properties.fr} (voisin)`,
        atlas: false,
      }),
    ),
  ),
];

const grid = landGrid(read<unknown>("public/atlas/land.json").features, AREA);
const last = new Date().getUTCFullYear();
const byYear = [];
for (let year = FIRST; year <= last; year += STEP)
  byYear.push({ year, blots: blotsAt(grid, shapes, year) });
const gaps = trackGaps(byYear);
writeFileSync("docs/a-verifier/vides-carte.md", renderGaps(gaps, STEP));
console.info(
  `${gaps.length} vides relevés de ${FIRST} à ${last} → docs/a-verifier/vides-carte.md.`,
);
