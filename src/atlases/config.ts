/**
 * Configuration des atlas. Un atlas est une vue de la même base (filtre par sphères, thème,
 * cadrage et période), pas un déploiement séparé. Voir docs/01-vision-produit.md.
 */
import type { Extent } from "@/lib/map-extent";
import type { Anchor, Frame, Outline } from "@/lib/portal-map";
import type { ThemeId } from "@/theme/themes";

export type AtlasStatus = "active" | "coming_soon";
export type Sphere = "muslim" | "european" | "asian" | "americas" | "african";

export interface Atlas {
  /** Segment d'URL : `/[locale]/<slug>`. */
  slug: string;
  status: AtlasStatus;
  theme: ThemeId;
  /** Sphères affichées ; vide = toutes (atlas mondial). */
  spheres: readonly Sphere[];
  /** Première année de la frise ; la dernière est l'année en cours. */
  minYear: number;
  /** Année affichée à l'ouverture. */
  defaultYear: number;
  /** Cadrage initial de la carte. */
  view: { center: readonly [number, number]; zoom: number };
  /** Zone de la carte (ouest, sud, est, nord) : on ne recule ni ne glisse au-delà. */
  extent: Extent;
  /** Emprise de l'illustration (portail, aperçu) : ouest, sud, est, nord en degrés. */
  frame: readonly [number, number, number, number];
  /** Calendriers affichés dans la frise. */
  calendars: readonly ("gregorian" | "hijri")[];
}

export const ATLASES: readonly Atlas[] = [
  {
    slug: "mondial",
    status: "coming_soon",
    theme: "global",
    spheres: [],
    minYear: -3000,
    defaultYear: 1000,
    view: { center: [20, 25], zoom: 2 },
    extent: [-180, -60, 180, 80],
    frame: [-180, -58, 180, 80],
    calendars: ["gregorian", "hijri"],
  },
  {
    slug: "musulman",
    status: "active",
    theme: "muslim",
    spheres: ["muslim"],
    minYear: 610,
    defaultYear: 1099,
    view: { center: [30, 30], zoom: 3 },
    extent: [-20, -15, 142, 74],
    frame: [-20, 0, 100, 50],
    calendars: ["gregorian", "hijri"],
  },
  {
    slug: "africain",
    status: "coming_soon",
    theme: "african",
    spheres: ["african"],
    minYear: -3000,
    defaultYear: 1324,
    view: { center: [18, 4], zoom: 2.6 },
    extent: [-26, -37, 60, 40],
    frame: [-20, -36, 55, 38],
    calendars: ["gregorian"],
  },
  {
    slug: "europeen",
    status: "active",
    theme: "european",
    spheres: ["european"],
    // Fin de l'Empire romain d'Occident (plan 2026-12-18).
    minYear: 476,
    defaultYear: 1000,
    view: { center: [12, 48], zoom: 3.5 },
    extent: [-27, 32, 62, 72],
    frame: [-25, 34, 45, 71],
    calendars: ["gregorian"],
  },
  {
    slug: "asiatique",
    status: "coming_soon",
    theme: "asian",
    spheres: ["asian"],
    minYear: -2000,
    defaultYear: 1000,
    view: { center: [100, 30], zoom: 3 },
    extent: [25, -13, 150, 60],
    frame: [60, -12, 150, 55],
    calendars: ["gregorian"],
  },
  {
    slug: "ameriques",
    status: "active",
    theme: "americas",
    spheres: ["americas"],
    minYear: 250,
    defaultYear: 1500,
    view: { center: [-80, 10], zoom: 2.5 },
    extent: [-170, -58, -28, 76],
    frame: [-170, -56, -30, 72],
    calendars: ["gregorian"],
  },
];

export type AtlasSlug = (typeof ATLASES)[number]["slug"];

/** Atlas d'un segment d'URL, ou `undefined` s'il n'existe pas. */
export function findAtlas(slug: string): Atlas | undefined {
  return ATLASES.find((atlas) => atlas.slug === slug);
}

/** Thème d'un atlas ; celui du portail pour une page commune ou une religion sans atlas. */
export function themeOf(slug: string | undefined): ThemeId {
  return (slug && findAtlas(slug)?.theme) || "portal";
}

/** L'atlas date-t-il aussi en années de l'hégire (atlas mondial et musulman) ? */
export function usesHijri(slug: string): boolean {
  return findAtlas(slug)?.calendars.includes("hijri") ?? false;
}

/** Dernière année de la frise : l'année en cours. */
export function maxYear(now: Date = new Date()): number {
  return now.getUTCFullYear();
}
