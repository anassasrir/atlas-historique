/** Géométries GeoJSON utilisées par le pipeline (WGS 84, longitude puis latitude). */
export interface PolygonGeometry {
  type: "Polygon";
  coordinates: number[][][];
}

export interface MultiPolygonGeometry {
  type: "MultiPolygon";
  coordinates: number[][][][];
}
