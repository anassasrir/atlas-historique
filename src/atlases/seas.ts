/**
 * Mers et océans nommés sur la carte (étape 3.6) : position du nom (longitude, latitude) ; le nom
 * vient des traductions (`map.seas.<clé>`).
 */
export const SEAS = [
  { key: "atlantique", at: [-24, 31] },
  { key: "mediterranee", at: [17.5, 35.4] },
  { key: "noire", at: [34, 43.3] },
  { key: "caspienne", at: [50.6, 41.8] },
  { key: "rouge", at: [38.6, 20.6] },
  { key: "golfe-persique", at: [51.6, 27.1] },
  { key: "arabie", at: [63, 15] },
  { key: "indien", at: [74, -4] },
  // Atlas européen (plan 2026-12-18).
  { key: "nord", at: [3.5, 56] },
  { key: "baltique", at: [19.5, 57.5] },
  { key: "norvege", at: [3, 67] },
  { key: "adriatique", at: [15.3, 43] },
  { key: "egee", at: [25, 38.8] },
] as const satisfies readonly { key: string; at: readonly [number, number] }[];
