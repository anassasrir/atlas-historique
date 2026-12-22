/**
 * Décodage TopoJSON (ticket 110) : les tranches de territoires sont publiées en topologie, où
 * chaque bord n'est écrit qu'une fois. L'Empire britannique redessiné chaque année partage ainsi
 * ses côtes d'une forme à l'autre : la tranche de 1900 de l'atlas asiatique passe de 1,5 Mo à
 * 0,25 Mo compressés. Seul ce que produit mapshaper est géré : une collection de polygones et de
 * multipolygones, arcs quantifiés et codés en différences.
 */

type Position = [number, number];

interface TopoGeometry {
  type: "Polygon" | "MultiPolygon" | null;
  /** Polygon : anneaux d'indices d'arcs ; MultiPolygon : polygones d'anneaux. */
  arcs?: number[][] | number[][][];
  properties?: Record<string, unknown>;
  id?: string | number;
}

export interface Topology {
  type: "Topology";
  arcs: Position[][];
  transform?: { scale: Position; translate: Position };
  objects: Record<string, { type: "GeometryCollection"; geometries: TopoGeometry[] }>;
}

export interface DecodedFeature {
  type: "Feature";
  id?: string | number;
  properties: Record<string, unknown>;
  geometry:
    | { type: "Polygon"; coordinates: Position[][] }
    | { type: "MultiPolygon"; coordinates: Position[][][] };
}

/** Arcs en coordonnées absolues : cumul des différences, puis échelle et translation. */
function absoluteArcs({ arcs, transform }: Topology): Position[][] {
  if (!transform) return arcs;
  const [sx, sy] = transform.scale;
  const [tx, ty] = transform.translate;
  return arcs.map((arc) => {
    let x = 0;
    let y = 0;
    return arc.map(([dx, dy]) => {
      x += dx;
      y += dy;
      return [x * sx + tx, y * sy + ty];
    });
  });
}

/** Première collection d'une topologie → GeoJSON ; les géométries vides sont écartées. */
export function decodeTopology(topology: Topology): {
  type: "FeatureCollection";
  features: DecodedFeature[];
} {
  const arcs = absoluteArcs(topology);
  // Indice négatif (~i) : arc i parcouru à l'envers. Le premier point d'un arc est le dernier
  // du précédent : il n'est pas répété.
  const ring = (indices: number[]): Position[] => {
    const points: Position[] = [];
    for (const index of indices) {
      const arc = index >= 0 ? arcs[index]! : [...arcs[~index]!].reverse();
      points.push(...(points.length > 0 ? arc.slice(1) : arc));
    }
    return points;
  };
  const collection = Object.values(topology.objects)[0];
  const features: DecodedFeature[] = [];
  for (const g of collection?.geometries ?? []) {
    if (!g.type || !g.arcs) continue;
    const geometry: DecodedFeature["geometry"] =
      g.type === "Polygon"
        ? { type: "Polygon", coordinates: (g.arcs as number[][]).map(ring) }
        : {
            type: "MultiPolygon",
            coordinates: (g.arcs as number[][][]).map((polygon) => polygon.map(ring)),
          };
    features.push({
      type: "Feature",
      ...(g.id !== undefined ? { id: g.id } : {}),
      properties: g.properties ?? {},
      geometry,
    });
  }
  return { type: "FeatureCollection", features };
}
