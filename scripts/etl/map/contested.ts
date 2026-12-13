/**
 * Zones contestées contemporaines (décision 0005, étape 6) : formes de Natural Earth
 * (`ne_10m_admin_0_disputed_areas`, version figée dans data/sources.lock.json), datées par
 * `data/curated/contested-zones.csv`. Dessinées hachurées au-dessus des territoires : la couleur
 * dessous reste celle du contrôle de fait (gris pour un voisin), le nom et la note suivent la
 * terminologie de l'ONU (messages `map.contested.<clé>` et `map.notes.<clé>`).
 */
import { parseCsv } from "../lib/csv";
import { roundGeometry } from "./export";

type Position = number[];
type Geometry =
  | { type: "Polygon"; coordinates: Position[][] }
  | { type: "MultiPolygon"; coordinates: Position[][][] };

export interface ContestedZone {
  key: string;
  neName: string;
  from: number;
  to: number;
  source: string;
}

/** Lit `contested-zones.csv` ; vérifie la clé, les années et la source. */
export function readContestedZones(text: string, sources: ReadonlySet<string>): ContestedZone[] {
  const seen = new Set<string>();
  return parseCsv(text).map((row, i) => {
    const where = `contested-zones.csv, ligne ${i + 2}`;
    const key = row.key ?? "";
    if (!/^[a-z0-9-]+$/.test(key)) throw new Error(`${where} : clé « ${key} »`);
    if (seen.has(key)) throw new Error(`${where} : clé ${key} en double`);
    seen.add(key);
    const from = Number(row.from);
    const to = Number(row.to);
    if (!Number.isInteger(from) || !Number.isInteger(to) || from > to)
      throw new Error(`${where} : années ${row.from}-${row.to}`);
    if (!sources.has(row.source ?? "")) throw new Error(`${where} : source « ${row.source} »`);
    if (!row.ne_name) throw new Error(`${where} : nom Natural Earth manquant`);
    return { key, neName: row.ne_name, from, to, source: row.source! };
  });
}

/** Formes publiées (`contested.json`) : une par zone, propriétés `key`, `from`, `to`. */
export function mapContested(
  features: readonly { properties: { BRK_NAME?: string }; geometry: Geometry }[],
  zones: readonly ContestedZone[],
) {
  return {
    type: "FeatureCollection" as const,
    features: zones.map((z) => {
      const shape = features.find((f) => f.properties.BRK_NAME === z.neName);
      if (!shape) throw new Error(`Zone ${z.key} : « ${z.neName} » absent de Natural Earth`);
      return {
        type: "Feature" as const,
        properties: { key: z.key, from: z.from, to: z.to },
        geometry: roundGeometry(shape.geometry, 3)!,
      };
    }),
  };
}
