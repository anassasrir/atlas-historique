/**
 * Tranches de territoires en TopoJSON (ticket 110) : chaque bord partagé n'est écrit qu'une fois.
 * Les empires coloniaux redessinés chaque année partagent leurs côtes d'une forme à l'autre ; la
 * carte décode avec `src/lib/topology.ts`. Quantification au millionième de l'emprise : moins de
 * 40 m pour le monde entier, sous la précision des tracés.
 */
import mapshaper from "mapshaper";

export const QUANTIZATION = 1_000_000;

/** Collection GeoJSON → topologie (texte), propriétés et identifiants gardés. */
export async function toTopology(collection: { type: "FeatureCollection"; features: unknown[] }) {
  if (collection.features.length === 0)
    return JSON.stringify({ type: "Topology", arcs: [], objects: {} });
  const output = await mapshaper.applyCommands(
    `-i chunk.json -o chunk.topo.json format=topojson quantization=${QUANTIZATION}`,
    { "chunk.json": collection },
  );
  return String(output["chunk.topo.json"]);
}
