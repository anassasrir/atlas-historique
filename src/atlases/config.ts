/**
 * Configuration des atlas. Un atlas est une vue de la même base (filtre par sphères, thème,
 * cadrage et période), pas un déploiement séparé. Voir docs/01-vision-produit.md.
 */
import type { Extent } from "@/lib/map-extent";
import type { Anchor, Frame, Outline } from "@/lib/portal-map";
import type { ThemeId } from "@/theme/themes";

export type AtlasStatus = "active" | "coming_soon";
/** Religions des atlas religieux (plan 2026-12-22) ; l'islam a l'atlas du monde musulman. */
export const RELIGIONS = ["christian", "jewish", "hindu", "buddhist"] as const;
export type Religion = (typeof RELIGIONS)[number];
export type Sphere = "muslim" | "european" | "asian" | "americas" | "african" | Religion;

/** Atlas sur la carte du portail (maquette 08) : région, ou repère d'une religion. */
export interface PortalRegion {
  /** Rectangle de la région, plus serré que l'illustration ; absent pour une religion. */
  frame?: Frame;
  /** Contour (longitude, latitude) dans ce rectangle, quand la région n'en remplit pas les coins. */
  outline?: Outline;
  /** Place de l'étiquette et de l'encart. */
  label: Anchor;
  panel: Anchor;
  /**
   * Teintes de la carte du portail, celles du thème de l'atlas ; l'accent sert aux titres et au
   * bouton, `highlight` à l'aire survolée : la teinte de l'atlas en vif (le pourpre chrétien ne
   * devient pas l'or de son bouton, confondu avec le bouddhiste).
   */
  colors: { land: string; sea: string; line: string; accent: string; highlight: string };
}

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
  /** Région de la carte du portail (absent pour l'atlas mondial). */
  portal?: PortalRegion;
  /** Calendriers affichés dans la frise. */
  calendars: readonly ("gregorian" | "hijri")[];
}

export const ATLASES: readonly Atlas[] = [
  {
    slug: "mondial",
    status: "active",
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
    portal: {
      label: { at: [-14, 27], corner: "top-left" },
      panel: { at: [-20, 50], corner: "top-right" },
      // Vert sur le portail : l'or du thème se confondait avec l'aire bouddhiste.
      colors: {
        land: "#2f6b4f",
        sea: "#0b1a14",
        line: "#4f9a74",
        accent: "#7fd1a3",
        highlight: "#7fd1a3",
      },
    },
    calendars: ["gregorian", "hijri"],
  },
  {
    slug: "africain",
    status: "active",
    theme: "african",
    spheres: ["african"],
    minYear: -3000,
    defaultYear: 1324,
    view: { center: [18, 4], zoom: 2.8 },
    extent: [-30, -50, 66, 48],
    frame: [-20, -36, 55, 38],
    portal: {
      frame: [-19, -36, 53, 37],
      // Isthme de Suez, mer Rouge, golfe d'Aden : l'Arabie est en Asie.
      outline: [
        [-19, 37],
        [32.4, 37],
        [32.4, 30],
        [34.7, 27.4],
        [38.6, 20.5],
        [42.6, 13.6],
        [43.4, 12.4],
        [45, 11.8],
        [53, 12.4],
        [53, -36],
        [-19, -36],
      ],
      label: { at: [-19, -36], corner: "bottom-left" },
      panel: { at: [-22, -36], corner: "bottom-right" },
      colors: {
        land: "#7a4a1c",
        sea: "#221109",
        line: "#b8782e",
        accent: "#f0a868",
        highlight: "#d0802e",
      },
    },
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
    portal: {
      frame: [-12, 35, 75, 72],
      // Anatolie et Caucase compris, comme dans l'atlas ; la Syrie et l'Irak sont en Asie. Jusqu'à
      // l'Oural, et au-delà au nord de 62° N jusqu'à 75° E, limite des données de l'atlas.
      outline: [
        [-12, 72],
        [75, 72],
        [75, 62],
        [60, 62],
        [60, 51],
        [51, 46.5],
        [48.6, 41.9],
        [50.6, 40.4],
        [49, 38.4],
        [48, 39.5],
        [46.5, 38.8],
        [44.8, 39.7],
        [44.8, 37.2],
        [42.4, 37.1],
        [36.7, 36.8],
        [36, 35.8],
        [36, 35],
        [-12, 35],
      ],
      label: { at: [-12, 71], corner: "top-left" },
      panel: { at: [-14, 71], corner: "top-right" },
      colors: {
        land: "#34418a",
        sea: "#141a44",
        line: "#6676c4",
        accent: "#c6cde2",
        highlight: "#5a6ad6",
      },
    },
    calendars: ["gregorian"],
  },
  {
    slug: "asiatique",
    status: "active",
    theme: "asian",
    spheres: ["asian"],
    minYear: -2000,
    defaultYear: 1000,
    view: { center: [80, 30], zoom: 2.8 },
    extent: [20, -20, 180, 78],
    frame: [26, -11, 180, 75],
    portal: {
      frame: [32.4, -11, 180, 78],
      // Du Levant et de l'Arabie au Japon et à toute la Sibérie ; au nord de 62° N, à l'ouest de
      // 75° E, c'est l'Europe. Le Pacifique au sud de l'équateur est l'Océanie.
      outline: [
        [51, 46.5],
        [60, 51],
        [60, 62],
        [75, 62],
        [75, 78],
        [180, 78],
        [180, 0],
        [147, 0],
        [147, -11],
        [66, -11],
        [58, 12.4],
        [45, 11.8],
        [43.4, 12.4],
        [42.6, 13.6],
        [38.6, 20.5],
        [34.7, 27.4],
        [32.4, 30],
        [32.4, 32.5],
        [36, 35.8],
        [36.7, 36.8],
        [42.4, 37.1],
        [44.8, 37.2],
        [44.8, 39.7],
        [46.5, 38.8],
        [48, 39.5],
        [49, 38.4],
        [50.6, 40.4],
      ],
      label: { at: [66, -11], corner: "bottom-left" },
      panel: { at: [165, -50], corner: "bottom-right" },
      colors: {
        land: "#6e2129",
        sea: "#240d10",
        line: "#a8434c",
        accent: "#f08a76",
        highlight: "#d04452",
      },
    },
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
    portal: {
      frame: [-138, -56, -33, 71],
      label: { at: [-132, 28], corner: "top-left" },
      panel: { at: [-178, -56], corner: "bottom-left" },
      colors: {
        land: "#1d5e56",
        sea: "#0b1f1d",
        line: "#3f9a8c",
        accent: "#7fdccb",
        highlight: "#2fae9a",
      },
    },
    calendars: ["gregorian"],
  },
  {
    // États dont le christianisme est la religion d'État (plan 2026-12-22, AV-C-1-001) :
    // l'Arménie, premier royaume chrétien (301), ouvre la frise.
    slug: "chretien",
    status: "active",
    theme: "christian",
    spheres: ["christian"],
    minYear: 301,
    defaultYear: 1100,
    view: { center: [20, 42], zoom: 2.5 },
    extent: [-180, -60, 180, 80],
    frame: [-180, -58, 180, 80],
    portal: {
      label: { at: [12.5, 41.9], corner: "bottom-right" },
      panel: { at: [-30, 60], corner: "top-right" },
      colors: {
        land: "#4f2e78",
        sea: "#1c1030",
        line: "#8560b8",
        accent: "#e5c47a",
        highlight: "#8f5fd0",
      },
    },
    calendars: ["gregorian"],
  },
  {
    // États dont le bouddhisme est la religion d'État (AV-B-1-001) : Anuradhapura (vers 247 av.
    // J.-C.) ouvre la frise.
    slug: "bouddhiste",
    status: "active",
    theme: "buddhist",
    spheres: ["buddhist"],
    minYear: -250,
    defaultYear: 1100,
    view: { center: [100, 28], zoom: 2.8 },
    extent: [20, -20, 160, 62],
    frame: [40, -11, 146, 55],
    portal: {
      label: { at: [112.5, 34.7], corner: "bottom-left" },
      panel: { at: [108, 32], corner: "top-left" },
      colors: {
        land: "#7a6118",
        sea: "#221a07",
        line: "#b8922e",
        accent: "#edbd45",
        highlight: "#d9a531",
      },
    },
    calendars: ["gregorian"],
  },
  {
    // États dont l'hindouisme est la religion d'État (AV-B-1-001) : le royaume Kuru, védique,
    // ouvre la frise.
    slug: "hindou",
    status: "active",
    theme: "hindu",
    spheres: ["hindu"],
    minYear: -1200,
    defaultYear: 1000,
    view: { center: [90, 18], zoom: 3.5 },
    extent: [50, -15, 140, 42],
    frame: [60, -12, 130, 38],
    portal: {
      label: { at: [83, 25.3], corner: "top-left" },
      panel: { at: [80, 5], corner: "top-left" },
      colors: {
        land: "#6e1f52",
        sea: "#260b1d",
        line: "#a8448a",
        accent: "#f6a24a",
        highlight: "#c9479a",
      },
    },
    calendars: ["gregorian"],
  },
  {
    // Royaumes juifs (AV-J-1-001) et lieux de culte de la diaspora (AV-J-1-002) : la monarchie
    // unifiée ouvre la frise ; le monde entier, des synagogues de Cochin à celle de Newport.
    slug: "juif",
    status: "active",
    theme: "jewish",
    spheres: ["jewish"],
    minYear: -1050,
    defaultYear: -900,
    view: { center: [35, 32], zoom: 3.5 },
    extent: [-180, -60, 180, 80],
    frame: [-180, -58, 180, 80],
    portal: {
      label: { at: [35.2, 31.8], corner: "bottom-left" },
      panel: { at: [35, 28], corner: "top-left" },
      colors: {
        land: "#2e3d8a",
        sea: "#11143a",
        line: "#5e74c8",
        accent: "#a9c4f5",
        highlight: "#4f74db",
      },
    },
    calendars: ["gregorian"],
  },
];

/** Entrée de la carte du portail. */
export interface PortalEntry {
  slug: string;
  status: AtlasStatus;
  portal: PortalRegion;
}

/** Régions annoncées sur le portail, sans atlas ni page pour l'instant. */
const PORTAL_SOON: readonly PortalEntry[] = [
  {
    slug: "oceanien",
    status: "coming_soon",
    portal: {
      frame: [112, -50, 180, 0],
      // Australie, Nouvelle-Zélande et Pacifique, à l'est de la Nouvelle-Guinée.
      outline: [
        [112, -11],
        [147, -11],
        [147, 0],
        [180, 0],
        [180, -50],
        [112, -50],
      ],
      label: { at: [116, -36], corner: "top-left" },
      panel: { at: [112, -12], corner: "top-right" },
      colors: {
        land: "#4a5563",
        sea: "#141a20",
        line: "#7d8896",
        accent: "#b8c4d2",
        highlight: "#b8c4d2",
      },
    },
  },
];

/** Atlas du plus ancien au plus récent (première année de la frise) : l'ordre du portail. */
const byAge = (atlases: readonly Atlas[]) => [...atlases].sort((a, b) => a.minYear - b.minYear);

/** Vue « Par région » : les atlas qui ont une région, du plus ancien, puis celles à venir. */
export const REGION_ENTRIES: readonly PortalEntry[] = [
  ...byAge(ATLASES).flatMap(({ slug, status, portal }) =>
    portal?.frame ? [{ slug, status, portal }] : [],
  ),
  ...PORTAL_SOON,
];

/**
 * Vue « Par religion ». Chaque atlas religieux a une aire tirée de ses données
 * (src/atlases/portal-area.json) et un nom posé sur un repère (pour les autres religions : Rome,
 * Jérusalem, Bénarès et Luoyang, premier temple bouddhique de Chine). Tous sont dans ATLASES ;
 * du plus ancien au plus récent.
 */
export const RELIGION_ENTRIES: readonly PortalEntry[] = byAge(ATLASES).flatMap(
  ({ slug, status, portal }) => (portal && !portal.frame ? [{ slug, status, portal }] : []),
);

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
