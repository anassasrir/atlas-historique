/**
 * Style de la carte d'un atlas (MapLibre). Aucun service tiers : fond Natural Earth et territoires
 * servis en GeoJSON statique depuis `public/atlas/` (docs/specs/2026-12-11-carte.md).
 */
import { extentEdge, outsideExtent, type Extent } from "./map-extent";
import type { ExpressionSpecification, StyleSpecification } from "maplibre-gl";
import type { Theme } from "@/theme/themes";
import { battleFilter, mapYear, monumentFilter, spanFilter, type LayerKey } from "@/lib/map-layers";

/**
 * Palette des territoires : douze teintes bien séparées, lisibles sur un fond sombre.
 * L'indice de chaque dynastie est attribué à l'export (`assignColors`) pour que deux voisines
 * contemporaines n'aient pas la même couleur.
 */
/** Couleur des terres sans forme (aucune frontière connue), reprise dans la légende. */
export function landColor(theme: Theme): string {
  return theme.land ?? theme.surface;
}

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
  /** Clé d'une note au survol (`map.notes.<clé>`), par exemple un territoire au statut contesté. */
  note?: string;
  /** Date de fin retenue quand la source prolonge la forme au-delà (AV-3-009) : forme atténuée. */
  beyondEnd?: number;
  /** État dépendant : clé de la mention entre parenthèses (`map.dependency.protectorat.france`). */
  dependency?: string;
  /** Point où écrire le nom (pôle d'inaccessibilité) et rayon du cercle inscrit, en degrés (3.6). */
  lx?: number;
  ly?: number;
  lr?: number;
}

/**
 * Dynasties présentes à une année, dans l'ordre de première apparition. Une forme prolongée après
 * la fin de la dynastie (`beyondEnd`) reste sur la carte mais ne compte pas dans la légende.
 */
export function visiblePolities(
  features: readonly { properties: TerritoryProps }[],
  year: number,
): string[] {
  const seen = new Set<string>();
  for (const { properties: p } of features)
    if (p.from <= year && p.to >= year && p.beyondEnd === undefined) seen.add(p.slug);
  return [...seen];
}

/** Noms des motifs de hachures (images de la carte) par type de suzeraineté. */
export const HATCH = {
  vassal: "hatch-vassal",
  nominal: "hatch-nominal",
  /** Zone contestée (décision 0005) : hachures dans l'autre sens. */
  contested: "hatch-contested",
} as const;

/** Territoires de l'année sous suzeraineté (vassal ou nominale) : hachurés. */
export function subordinateFilter(year: number): ExpressionSpecification {
  return ["all", yearFilter(year), ["in", ["get", "control"], ["literal", ["vassal", "nominal"]]]];
}

/** Couches filtrées par année : voisins en gris, territoires de l'atlas, repères nommés. */
export const TERRITORY_LAYERS = [
  "neighbours-fill",
  "neighbours-line",
  "territories-fill",
  "territories-line",
  "zones-fill",
  "zones-line",
  "points",
  "contested-hatch",
  "contested-line",
] as const;

/**
 * Repère nommé (`points.json`) : royaume sans forme connue, placé à son centre attesté.
 * `atlas` : dynastie de l'atlas (accent) ou État voisin (gris). `start`/`end` : dates du royaume ;
 * `from`/`to` : années d'affichage.
 */
export interface PointProps extends NeighbourProps {
  slug: string;
  atlas: boolean;
  /** Siège attesté (ville ou région), quand le repère en a un. */
  pfr?: string;
  pen?: string;
  par?: string;
  /** Ouvrage qui fonde le repère : « auteur, titre, date ». */
  src?: string;
  /** Zone reconstituée autour des sièges (`zones.json`, décision 0006) : couleur de la dynastie. */
  approx?: boolean;
  color?: number;
}

/** Repères visibles à une année. */
export function visiblePoints<P extends { from: number; to: number }>(
  features: readonly { properties: P }[],
  year: number,
): P[] {
  return features.map((f) => f.properties).filter((p) => p.from <= year && p.to >= year);
}

/** Propriétés d'une forme voisine (`neighbours/<siècle>.json`). */
export interface NeighbourProps {
  fr: string;
  en: string;
  ar: string;
  from: number;
  to: number;
  start: number;
  end: number;
  /** Point où écrire le nom et rayon du cercle inscrit, en degrés (3.6). */
  lx?: number;
  ly?: number;
  lr?: number;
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

/** Territoires occupés de l'année (contour en pointillés, décision 0005). */
export function occupiedFilter(year: number): ExpressionSpecification {
  return ["all", yearFilter(year), ["==", ["get", "control"], "occupe"]];
}

/** Formes d'une dynastie à l'année : contour mis en évidence au survol (carte ou légende). */
export function highlightFilter(year: number, slug: string | null): ExpressionSpecification {
  return ["all", yearFilter(year), ["==", ["get", "slug"], slug ?? ""]];
}

/** Couches des frontières actuelles, masquables depuis la légende (3.6c). */
export const BORDER_LAYERS = ["borders", "borders-disputed"] as const;

/** Couches MapLibre de chaque calque (3.4), affichées ou masquées par leur bouton. */
export const LAYER_IDS: Record<LayerKey, readonly string[]> = {
  cities: ["cities"],
  monuments: ["monuments"],
  routes: ["routes-casing", "routes"],
  naval: ["naval"],
  battles: ["battles"],
  figures: ["figures"],
};

/** Couches des calques survolables, de la plus petite à la plus étendue. */
export const LAYER_HOVER = [
  "battles",
  "naval",
  "monuments",
  "cities",
  "figures",
  "routes",
] as const;

/** Sources GeoJSON des calques, remplies une fois les données chargées. */
export const LAYER_SOURCES = ["battles", "cities", "monuments", "routes", "figures"] as const;

/** Filtres des calques pour une année (batailles : opacité selon leur âge). */
export function layerFilters(year: number) {
  return {
    battles: battleFilter(year, false),
    naval: battleFilter(year, true),
    monuments: monumentFilter(year),
    cities: spanFilter(mapYear(year)),
    figures: spanFilter(year),
    routes: spanFilter(year),
    "routes-casing": spanFilter(year),
  } as const;
}

/** Couches facultatives du fond de carte (3.6c). */
export interface Basemap {
  /** Frontières actuelles (GeoJSON) : traits fins par-dessus les dynasties. */
  borders?: string;
  /** Tuiles du relief ombré (`…/{z}/{x}/{y}.webp`) : ombres et lumières sur les couleurs. */
  relief?: string;
  /** Zone d'un atlas régional : le reste du monde est recouvert. */
  extent?: Extent;
}

/** Dernier zoom des tuiles du relief ; au-delà, la carte les agrandit. */
export const RELIEF_MAX_ZOOM = 4;

/**
 * Style complet : mer (fond), terres, territoires de l'année, puis, selon `basemap`, relief
 * ombré sur les couleurs et frontières actuelles (pointillés quand contestées).
 */
export function mapStyle(
  theme: Theme,
  landUrl: string,
  year: number,
  basemap: Basemap = {},
): StyleSpecification {
  const bordersUrl = basemap.borders;
  // Trait fin, plus épais en zoomant : repère discret, la couleur des dynasties reste lisible.
  const borderWidth: ExpressionSpecification = [
    "interpolate",
    ["linear"],
    ["zoom"],
    2,
    0.5,
    7,
    1.2,
  ];
  const borders: StyleSpecification["layers"] = bordersUrl
    ? [
        {
          id: "borders",
          type: "line",
          source: "borders",
          filter: ["!", ["has", "d"]],
          paint: { "line-color": theme.text, "line-opacity": 0.45, "line-width": borderWidth },
        },
        {
          id: "borders-disputed",
          type: "line",
          source: "borders",
          filter: ["has", "d"],
          paint: {
            "line-color": theme.text,
            "line-opacity": 0.45,
            "line-width": borderWidth,
            "line-dasharray": [3, 3],
          },
        },
      ]
    : [];
  const color: ExpressionSpecification = [
    "to-color",
    ["at", ["get", "color"], ["literal", [...POLITY_PALETTE]]],
  ];
  const filter = yearFilter(year);
  const filters = layerFilters(year);
  // Icônes (map-icons.ts, ajoutées par la carte) toujours affichées : peu de points à la fois
  // (une décennie de batailles).
  const icon = { "icon-allow-overlap": true, "icon-ignore-placement": true } as const;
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
      points: { type: "geojson", data: { type: "FeatureCollection", features: [] } },
      zones: { type: "geojson", data: { type: "FeatureCollection", features: [] } },
      ...Object.fromEntries(
        LAYER_SOURCES.map((id) => [
          id,
          { type: "geojson" as const, data: { type: "FeatureCollection" as const, features: [] } },
        ]),
      ),
      ...(basemap.relief
        ? {
            relief: {
              type: "raster" as const,
              tiles: [basemap.relief],
              tileSize: 256,
              minzoom: 1,
              maxzoom: RELIEF_MAX_ZOOM,
              attribution: "Natural Earth",
            },
          }
        : {}),
      ...(basemap.extent
        ? {
            outside: { type: "geojson" as const, data: outsideExtent(basemap.extent) },
            edge: { type: "geojson" as const, data: extentEdge(basemap.extent) },
          }
        : {}),
      contested: {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
        attribution: "Natural Earth",
      },
      ...(bordersUrl
        ? {
            borders: {
              type: "geojson" as const,
              data: bordersUrl,
              attribution: "Natural Earth",
            },
          }
        : {}),
    },
    layers: [
      { id: "sea", type: "background", paint: { "background-color": theme.sea ?? theme.bg } },
      {
        id: "land",
        type: "fill",
        source: "land",
        paint: { "fill-color": landColor(theme), "fill-outline-color": theme.line },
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
        // Formes superposées (république du Rif dans la zone espagnole du protectorat) : la plus
        // petite (rayon inscrit lr) dessinée au-dessus.
        layout: { "fill-sort-key": ["-", 0, ["coalesce", ["get", "lr"], 0]] },
        paint: {
          "fill-color": color,
          // Atténuée : sous suzeraineté, ou prolongée par la source après la fin de la dynastie.
          "fill-opacity": [
            "case",
            ["has", "beyondEnd"],
            0.18,
            ["match", ["get", "control"], "direct", 0.55, 0.3],
          ],
        },
      },
      {
        // Hachures : vassal (serrées) ou sous suzeraineté nominale (espacées). Motifs ajoutés par
        // la carte avant les données, voir hatchPattern.
        id: "territories-hatch",
        type: "fill",
        source: "territories",
        filter: subordinateFilter(year),
        paint: {
          "fill-pattern": ["match", ["get", "control"], "vassal", HATCH.vassal, HATCH.nominal],
        },
      },
      ...(basemap.relief
        ? [
            {
              id: "relief",
              type: "raster" as const,
              source: "relief",
              paint: { "raster-fade-duration": 0 },
            },
          ]
        : []),
      {
        id: "territories-line",
        type: "line",
        source: "territories",
        filter,
        paint: { "line-color": color, "line-width": 1.2 },
      },
      {
        // Zones reconstituées (décision 0006) : étendue approximative, plus pâle que les formes
        // connues, contour en pointillés ; gris pour un État hors de l'atlas.
        id: "zones-fill",
        type: "fill",
        source: "zones",
        filter,
        paint: {
          "fill-color": ["case", ["get", "atlas"], color, theme.muted],
          "fill-opacity": 0.28,
        },
      },
      {
        id: "zones-line",
        type: "line",
        source: "zones",
        filter,
        paint: {
          "line-color": ["case", ["get", "atlas"], color, theme.muted],
          "line-width": 1.2,
          "line-dasharray": [3, 2],
        },
      },
      {
        id: "territories-occupied",
        type: "line",
        source: "territories",
        filter: occupiedFilter(year),
        paint: { "line-color": theme.text, "line-width": 1.5, "line-dasharray": [2, 2] },
      },
      // Zones contestées (décision 0005) : hachurées sur la couleur du contrôle de fait (gris pour
      // un voisin), contour en tirets.
      {
        id: "contested-hatch",
        type: "fill",
        source: "contested",
        filter,
        paint: { "fill-pattern": HATCH.contested },
      },
      {
        id: "contested-line",
        type: "line",
        source: "contested",
        filter,
        paint: { "line-color": theme.text, "line-width": 1, "line-dasharray": [3, 2] },
      },
      ...borders,
      {
        id: "territories-highlight",
        type: "line",
        source: "territories",
        filter: highlightFilter(year, null),
        paint: { "line-color": theme.text, "line-width": 2.5 },
      },
      // Calques (3.4) : routes sous les points, batailles au-dessus de tout.
      {
        id: "routes-casing",
        type: "line",
        source: "routes",
        filter: filters.routes,
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": "#0f181f", "line-opacity": 0.45, "line-width": 4.5 },
      },
      {
        // Route maritime en tirets, route terrestre en trait plein.
        id: "routes",
        type: "line",
        source: "routes",
        filter: filters.routes,
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": theme.accent,
          "line-opacity": 0.9,
          "line-width": 2,
          "line-dasharray": [
            "match",
            ["get", "kind"],
            "maritime",
            ["literal", [2, 1.5]],
            ["literal", [1, 0]],
          ],
        },
      },
      {
        // Personnage vivant l'année choisie : livre ouvert (aucune figuration, décision 0005).
        // Sans chevauchement : quand deux se gênent, le plus connu (r) reste.
        id: "figures",
        type: "symbol",
        source: "figures",
        filter: filters.figures,
        layout: {
          "icon-image": "icon-figure",
          // Personnage célèbre (f) : médaillon plus grand, son nom écrit dessous (map-labels.ts).
          "icon-size": [
            "interpolate",
            ["linear"],
            ["zoom"],
            2,
            ["case", ["has", "f"], 0.8, 0.6],
            6,
            ["case", ["has", "f"], 1.1, 0.85],
          ],
          "symbol-sort-key": ["-", 0, ["get", "r"]],
        },
      },
      {
        // Ville capitale : médaillon (map-icons.ts), plus petit que les batailles.
        id: "cities",
        type: "symbol",
        source: "cities",
        filter: filters.cities,
        layout: {
          ...icon,
          "icon-image": "icon-city",
          "icon-size": ["interpolate", ["linear"], ["zoom"], 2, 0.5, 6, 0.75],
        },
      },
      {
        id: "monuments",
        type: "symbol",
        source: "monuments",
        filter: filters.monuments,
        layout: { ...icon, "icon-image": "icon-monument", "icon-size": 0.85 },
      },
      {
        id: "naval",
        type: "symbol",
        source: "battles",
        filter: filters.naval,
        layout: { ...icon, "icon-image": "icon-naval" },
      },
      {
        id: "battles",
        type: "symbol",
        source: "battles",
        filter: filters.battles,
        // Siège : tour crénelée ; bataille : épées croisées.
        layout: {
          ...icon,
          "icon-image": ["match", ["get", "k"], "s", "icon-siege", "icon-battle"],
        },
      },
      {
        // Étendue inconnue : un rond au centre attesté, aucune frontière inventée. Au-dessus des
        // calques : un État sans forme compte plus qu'un monument de sa capitale (Fès, 1042).
        id: "points",
        type: "circle",
        source: "points",
        filter,
        // Discret : la couleur de l'État (comme ses zones), petit au loin, cerclé de sombre comme
        // un repère de carte ; plus de gros disques jaunes qui couvraient la vue du monde.
        paint: {
          "circle-radius": ["interpolate", ["linear"], ["zoom"], 1, 2.5, 4, 4, 7, 6],
          "circle-color": ["case", ["get", "atlas"], color, theme.muted],
          "circle-opacity": 0.95,
          "circle-stroke-color": theme.bg,
          "circle-stroke-width": ["interpolate", ["linear"], ["zoom"], 1, 0.75, 5, 1.5],
        },
      },
      // En dernier : rien ne dépasse de la zone de l'atlas.
      ...(basemap.extent
        ? [
            {
              id: "outside",
              type: "fill" as const,
              source: "outside",
              paint: { "fill-color": theme.sea ?? theme.bg, "fill-antialias": false },
            },
            {
              id: "outside-edge",
              type: "line" as const,
              source: "edge",
              paint: { "line-color": theme.accent, "line-opacity": 0.35, "line-width": 1 },
            },
          ]
        : []),
    ],
  };
}

/**
 * Couleur des repères nommés (étendue inconnue) : celle de la zone reconstituée du même État,
 * sinon une couleur stable tirée de son identifiant. Un repère prend ainsi la teinte de son
 * État, comme ses zones, au lieu d'un même jaune pour tous.
 */
export function colorPoints<F extends { properties: { slug: string } }>(
  points: { type: "FeatureCollection"; features: F[] },
  zones: readonly { properties: { slug: string; color?: number } }[],
): { type: "FeatureCollection"; features: (F & { properties: { color: number } })[] } {
  const bySlug = new Map(zones.map((z) => [z.properties.slug, z.properties.color]));
  const hash = (slug: string) =>
    [...slug].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % POLITY_PALETTE.length;
  return {
    ...points,
    features: points.features.map((f) => ({
      ...f,
      properties: {
        ...f.properties,
        color: bySlug.get(f.properties.slug) ?? hash(f.properties.slug),
      },
    })),
  };
}
