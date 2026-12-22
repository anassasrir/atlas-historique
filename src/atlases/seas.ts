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
  // Atlas des Amériques (plan 2026-12-18).
  { key: "pacifique", at: [-112, 8] },
  { key: "atlantique-ouest", at: [-52, 24] },
  { key: "atlantique-sud", at: [-28, -28] },
  { key: "caraibes", at: [-76, 15] },
  { key: "golfe-du-mexique", at: [-91, 25] },
  { key: "hudson", at: [-86, 59] },
  // Atlas africain (plan 2026-12-22).
  { key: "golfe-de-guinee", at: [2.5, 1.5] },
  { key: "atlantique-afrique", at: [-8, -18] },
  { key: "mozambique", at: [41.2, -19] },
  { key: "indien-afrique", at: [56, -30] },
  // Atlas asiatique (plan 2026-12-22).
  { key: "chine-meridionale", at: [114, 13] },
  { key: "chine-orientale", at: [126, 29] },
  { key: "japon", at: [135, 40.5] },
  { key: "bengale", at: [89, 15] },
  { key: "java", at: [111, -5] },
  { key: "pacifique-asie", at: [145, 22] },
] as const satisfies readonly { key: string; at: readonly [number, number] }[];
