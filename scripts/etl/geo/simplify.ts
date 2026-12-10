/**
 * Simplification topologique de toute la couche avec mapshaper : les points communs à plusieurs
 * formes (frontières entre voisins, même dynastie d'une année à l'autre) sont simplifiés une seule
 * fois, donc sans trous ni chevauchements créés. `keep-shapes` garde les petites formes (îles, enclaves).
 */
import mapshaper from "mapshaper";
import type { Territory } from "./cliopatria";

export interface SimplifyOptions {
  /** Distance minimale entre deux points gardés, en mètres. */
  intervalMeters: number;
  /** Arrondi des coordonnées en degrés (0.0001 ≈ 11 m). */
  precision: number;
}

export async function simplifyTerritories(
  territories: readonly Territory[],
  { intervalMeters, precision }: SimplifyOptions,
): Promise<Territory[]> {
  if (territories.length === 0) return [];
  const input = { type: "FeatureCollection", features: territories };
  const output = await mapshaper.applyCommands(
    `-i in.json -simplify interval=${intervalMeters} keep-shapes -o out.json precision=${precision}`,
    { "in.json": input },
  );
  const collection = JSON.parse(String(output["out.json"])) as { features: Territory[] };
  return collection.features;
}
