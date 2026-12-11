/**
 * Style de la carte d'un atlas (MapLibre). Aucun service tiers : fond Natural Earth et territoires
 * servis en GeoJSON statique depuis `public/atlas/` (docs/specs/2026-12-11-carte.md).
 */
import type { ExpressionSpecification, StyleSpecification } from "maplibre-gl";
import type { Theme } from "@/theme/themes";

/**
 * Palette des territoires : douze teintes bien séparées, lisibles sur un fond sombre.
 * L'indice de chaque dynastie est attribué à l'export (`assignColors`) pour que deux voisines
 * contemporaines n'aient pas la même couleur.
 */
export const POLITY_PALETTE = [
  "#c9a24a",
  "#3f8fb5",
  "#b5564b",
  "#5e9e4f",
  "#9a6fb0",
  "#d07f3a",
  "#3fa59a",
  "#c45f8c",
  "#8c9a3c",
  "#6f7fd0",
  "#a8794f",
  "#d0c060",
] as const;

/** Filtre MapLibre : formes dont l'intervalle `[from, to]` contient l'année. */
export function yearFilter(year: number): ExpressionSpecification {
  return ["all", ["<=", ["get", "from"], year], [">=", ["get", "to"], year]];
}

/** Propriétés d'une forme de territoire dans `territories.json`. */
export interface TerritoryProps {
  slug: string;
  from: number;
  to: number;
  control: string;
  overlord: string | null;
  color: number;
}

/** Dynasties présentes à une année, dans l'ordre de première apparition. */
export function visiblePolities(
  features: readonly { properties: TerritoryProps }[],
  year: number,
): string[] {
  const seen = new Set<string>();
  for (const { properties: p } of features) if (p.from <= year && p.to >= year) seen.add(p.slug);
  return [...seen];
}

/** Couches filtrées par année : voisins en gris, puis territoires de l'atlas. */
export const TERRITORY_LAYERS = [
  "neighbours-fill",
  "neighbours-line",
  "territories-fill",
  "territories-line",
] as const;

/** Propriétés d'une forme voisine (`neighbours/<siècle>.json`). */
export interface NeighbourProps {
  fr: string;
  en: string;
  ar: string;
  from: number;
  to: number;
  start: number;
  end: number;
}

/** Siècle (année de début) d'une année : fichier de voisins à charger. */
export function centuryOf(year: number): number {
  return Math.floor(year / 100) * 100;
}

/** Contour mis en évidence d'un voisin survolé (repéré par son nom anglais). */
export function neighbourHighlightFilter(
  year: number,
  name: string | null,
): ExpressionSpecification {
  return ["all", yearFilter(year), ["==", ["get", "en"], name ?? ""]];
}

/** Formes d'une dynastie à l'année : contour mis en évidence au survol (carte ou légende). */
export function highlightFilter(year: number, slug: string | null): ExpressionSpecification {
  return ["all", yearFilter(year), ["==", ["get", "slug"], slug ?? ""]];
}

/** Style complet : mer (fond), terres, territoires de l'année. */
export function mapStyle(theme: Theme, landUrl: string, year: number): StyleSpecification {
  const color: ExpressionSpecification = [
    "to-color",
    ["at", ["get", "color"], ["literal", [...POLITY_PALETTE]]],
  ];
  const filter = yearFilter(year);
  return {
    version: 8,
    sources: {
      land: { type: "geojson", data: landUrl, attribution: "Natural Earth" },
      neighbours: {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
      },
      territories: {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
        attribution: "Cliopatria (Seshat, CC BY 4.0)",
      },
    },
    layers: [
      { id: "sea", type: "background", paint: { "background-color": theme.bg } },
      {
        id: "land",
        type: "fill",
        source: "land",
        paint: { "fill-color": theme.surface, "fill-outline-color": theme.line },
      },
      {
        id: "neighbours-fill",
        type: "fill",
        source: "neighbours",
        filter,
        paint: { "fill-color": theme.muted, "fill-opacity": 0.12 },
      },
      {
        id: "neighbours-line",
        type: "line",
        source: "neighbours",
        filter,
        paint: { "line-color": theme.muted, "line-opacity": 0.45, "line-width": 0.7 },
      },
      {
        id: "neighbours-highlight",
        type: "line",
        source: "neighbours",
        filter: neighbourHighlightFilter(year, null),
        paint: { "line-color": theme.text, "line-width": 2 },
      },
      {
        id: "territories-fill",
        type: "fill",
        source: "territories",
        filter,
        paint: {
          "fill-color": color,
          "fill-opacity": ["match", ["get", "control"], "direct", 0.55, 0.3],
        },
      },
      {
        id: "territories-line",
        type: "line",
        source: "territories",
        filter,
        paint: { "line-color": color, "line-width": 1.2 },
      },
      {
        id: "territories-highlight",
        type: "line",
        source: "territories",
        filter: highlightFilter(year, null),
        paint: { "line-color": theme.text, "line-width": 2.5 },
      },
    ],
  };
}
