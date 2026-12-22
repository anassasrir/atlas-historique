/**
 * Jetons de couleur par thème (UI-01). Chaque atlas a son thème ; le portail a le sien.
 * Les valeurs sont injectées en variables CSS `--at-*` (voir `themeCss`) et exposées à Tailwind
 * dans `globals.css` (`bg-bg`, `text-muted`, `border-line`, `text-accent`…).
 * Le contraste AA de chaque thème est vérifié par `themes.test.ts` (UI-02).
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
  /** Africain : latérite, ocre du Sahel, sable. */
  african: {
    bg: "#120d0a",
    surface: "#1d1611",
    line: "#3a2c20",
    text: "#f1e6d6",
    muted: "#b3a28c",
    accent: "#d98a3d",
    onAccent: "#1a0e04",
  },
  /** Européen : bleu nuit royal, argent, héraldique. */
  european: {
    bg: "#0d1430",
    surface: "#161f42",
    line: "#2c3866",
    text: "#e8ebf2",
    muted: "#a7aec2",
    accent: "#c0c7d4",
    onAccent: "#10162e",
  },
  /** Asiatique : laque noire, rouge vermillon, jade. */
  asian: {
    bg: "#0d0b0b",
    surface: "#1a1414",
    line: "#3a2a28",
    text: "#f0e6dc",
    muted: "#b3a59a",
    accent: "#e5604a",
    onAccent: "#160806",
  },
  /** Chrétien : nuit de vitrail, lapis-lazuli. */
  christian: {
    bg: "#0b1120",
    surface: "#141c30",
    line: "#2a3654",
    text: "#eaeef5",
    muted: "#a6afc2",
    accent: "#8fb8e8",
    onAccent: "#0a1422",
  },
  /** Bouddhiste : laque brune, safran, or des stupas. */
  buddhist: {
    bg: "#120d08",
    surface: "#1e1610",
    line: "#3d2e1f",
    text: "#f3eadc",
    muted: "#b9a994",
    accent: "#e9b44c",
    onAccent: "#1a1002",
  },
  /** Hindou : terre rouge, vermillon, souci. */
  hindu: {
    bg: "#130c0a",
    surface: "#20140f",
    line: "#40291f",
    text: "#f4e7dc",
    muted: "#bba596",
    accent: "#f08c5a",
    onAccent: "#1c0a03",
  },
  /** Juif : nuit de Jérusalem, pierre claire, lavande. */
  jewish: {
    bg: "#0f0d18",
    surface: "#1a1726",
    line: "#332d4a",
    text: "#eeebf5",
    muted: "#aca6c0",
    accent: "#c4b8ea",
    onAccent: "#140f24",
  },
  /** Amériques : obsidienne, turquoise jade, terre cuite. */
  americas: {
    bg: "#0e0f10",
    surface: "#18191b",
    line: "#33302c",
    text: "#efe6da",
    muted: "#aca295",
    accent: "#4fb3a5",
    onAccent: "#071614",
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
