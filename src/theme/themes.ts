/**
 * Jetons de couleur par thème (UI-01). Chaque atlas a son thème ; le portail a le sien.
 * Les valeurs sont injectées en variables CSS `--at-*` (voir `themeCss`) et exposées à Tailwind
 * dans `globals.css` (`bg-bg`, `text-muted`, `border-line`, `text-accent`…).
 * Le contraste AA de chaque thème est vérifié par `themes.test.ts` (UI-02). Une teinte par atlas
 * (v1.20.0) : deux atlas d'une même vue du portail ne se ressemblent pas.
 */

export interface Theme {
  /** Fond de page. */
  bg: string;
  /** Fond des cartes, panneaux et barres. */
  surface: string;
  /** Bordures et séparateurs. */
  line: string;
  /** Texte principal. */
  text: string;
  /** Texte secondaire. */
  muted: string;
  /** Couleur d'accent (titres, liens, élément actif). */
  accent: string;
  /** Texte posé sur l'accent (boutons). */
  onAccent: string;
  /** Carte : mer et terres (par défaut le fond et les encadrés). */
  sea?: string;
  land?: string;
}

export const THEMES = {
  /** Portail : bleu nuit et or, teintes de la maquette 08. */
  portal: {
    bg: "#0b131a",
    surface: "#181f2a",
    line: "#283442",
    text: "#e8edf2",
    muted: "#abb5c1",
    accent: "#d4a95a",
    onAccent: "#0b131a",
  },
  /** Monde musulman : bleu ardoise et or pâle des maquettes (choix de l'utilisateur). */
  muslim: {
    bg: "#0f181f",
    surface: "#17232d",
    line: "#2e3e4b",
    text: "#ede8dc",
    muted: "#a3adb5",
    accent: "#ccbc9a",
    onAccent: "#17232d",
    sea: "#16293a",
    land: "#25333b",
  },
  /** Mondial : bleu nuit céleste, laiton, parchemin. */
  global: {
    bg: "#0c1524",
    surface: "#142036",
    line: "#2a3a55",
    text: "#ebe4d0",
    muted: "#a4a9b3",
    accent: "#c8a05a",
    onAccent: "#161006",
  },
  /** Africain : latérite rouge, ocre du Sahel, sable. */
  african: {
    bg: "#170c07",
    surface: "#26140b",
    line: "#4a2a18",
    text: "#f3e6d6",
    muted: "#c3a78c",
    accent: "#e08a3c",
    onAccent: "#1a0c03",
  },
  /** Européen : bleu roi, argent, héraldique. */
  european: {
    bg: "#0e1236",
    surface: "#18204f",
    line: "#2f3a7a",
    text: "#e9ecf7",
    muted: "#adb5d2",
    accent: "#c6cde2",
    onAccent: "#10162e",
  },
  /** Asiatique : laque cramoisie, vermillon. */
  asian: {
    bg: "#18090b",
    surface: "#290f13",
    line: "#542229",
    text: "#f6e6e3",
    muted: "#cfa6a2",
    accent: "#f26b52",
    onAccent: "#1c0604",
  },
  /** Chrétien : pourpre liturgique, or des enluminures. */
  christian: {
    bg: "#150b20",
    surface: "#221335",
    line: "#432a63",
    text: "#f1ebf7",
    muted: "#bba9d0",
    accent: "#e5c47a",
    onAccent: "#1c1206",
  },
  /** Bouddhiste : safran, or des stupas. */
  buddhist: {
    bg: "#141005",
    surface: "#231c0a",
    line: "#4a3c18",
    text: "#f5eedb",
    muted: "#c6b68e",
    accent: "#edbd45",
    onAccent: "#1a1302",
  },
  /** Hindou : lotus magenta, souci. */
  hindu: {
    bg: "#1a0814",
    surface: "#2b0f22",
    line: "#562444",
    text: "#f8e8f1",
    muted: "#d3a6c0",
    accent: "#f6a24a",
    onAccent: "#1f0c02",
  },
  /** Juif : bleu tekhelet, bleu ciel. */
  jewish: {
    bg: "#0c0d24",
    surface: "#16183a",
    line: "#2e3266",
    text: "#eceefa",
    muted: "#aab0d6",
    accent: "#a9c4f5",
    onAccent: "#0b1430",
  },
  /** Amériques : jade, turquoise. */
  americas: {
    bg: "#071312",
    surface: "#0d2220",
    line: "#1f4642",
    text: "#e6f2ef",
    muted: "#9fc0ba",
    accent: "#4fc9b6",
    onAccent: "#04201c",
  },
} as const satisfies Record<string, Theme>;

export type ThemeId = keyof typeof THEMES;

export const THEME_IDS = Object.keys(THEMES) as ThemeId[];

/**
 * Police des titres de chaque thème : nom affiché dans /design, variable déclarée dans fonts.ts et
 * graisse. Un trait léger partout ; Cormorant, très fin, monte d'un cran.
 */
export const HEADINGS: Record<ThemeId, { family: string; variable: string; weight: number }> = {
  portal: { family: "Cinzel", variable: "--font-cinzel", weight: 400 },
  global: { family: "Cinzel", variable: "--font-cinzel", weight: 400 },
  muslim: { family: "Aref Ruqaa", variable: "--font-aref-ruqaa", weight: 400 },
  african: { family: "Philosopher", variable: "--font-philosopher", weight: 400 },
  european: { family: "Cormorant Garamond", variable: "--font-cormorant", weight: 500 },
  asian: { family: "Shippori Mincho", variable: "--font-shippori", weight: 400 },
  americas: { family: "Federo", variable: "--font-federo", weight: 400 },
  christian: { family: "Cormorant Garamond", variable: "--font-cormorant", weight: 500 },
  buddhist: { family: "Shippori Mincho", variable: "--font-shippori", weight: 400 },
  hindu: { family: "Philosopher", variable: "--font-philosopher", weight: 400 },
  jewish: { family: "Cormorant Garamond", variable: "--font-cormorant", weight: 500 },
};

/** Jetons exposés en variables CSS (les couleurs de carte restent dans le style MapLibre). */
export type CssToken = Exclude<keyof Theme, "sea" | "land">;
const VARS: Record<CssToken, string> = {
  bg: "--at-bg",
  surface: "--at-surface",
  line: "--at-line",
  text: "--at-text",
  muted: "--at-muted",
  accent: "--at-accent",
  onAccent: "--at-on-accent",
};

/** Variables CSS d'un thème. */
export function themeVars(theme: Theme): Record<string, string> {
  return Object.fromEntries(
    (Object.keys(VARS) as CssToken[]).map((key) => [VARS[key], theme[key]]),
  );
}

/** Variables CSS de la police des titres d'un thème. */
const headingCss = (id: ThemeId) =>
  `--at-heading:var(${HEADINGS[id].variable});--at-heading-weight:${HEADINGS[id].weight};`;

/**
 * Feuille de style : une règle `[data-theme="<id>"]` par thème, le portail sur `:root`.
 * `[data-heading="<id>"]` ne prend que la police : nom d'un atlas cité hors de ses pages.
 */
export function themeCss(): string {
  const rule = (selector: string, id: ThemeId) =>
    `${selector}{${Object.entries(themeVars(THEMES[id]))
      .map(([name, value]) => `${name}:${value};`)
      .join("")}${headingCss(id)}color-scheme:dark;}`;
  return [
    rule(":root", "portal"),
    ...THEME_IDS.map((id) => rule(`[data-theme="${id}"]`, id)),
    ...THEME_IDS.map((id) => `[data-heading="${id}"]{${headingCss(id)}}`),
  ].join("");
}
