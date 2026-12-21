import { describe, expect, it } from "vitest";
import { contrast, luminance } from "./color";
import { readFileSync } from "node:fs";
import { HEADINGS, THEME_IDS, THEMES, themeCss, themeVars } from "./themes";

describe("contrast", () => {
  it("noir sur blanc = 21", () => {
    expect(contrast("#000000", "#ffffff")).toBeCloseTo(21, 5);
  });

  it("symétrique", () => {
    expect(contrast("#c9a24a", "#0b0d0f")).toBeCloseTo(contrast("#0b0d0f", "#c9a24a"), 10);
  });

  it("refuse une couleur mal formée", () => {
    expect(() => luminance("#fff")).toThrow();
  });
});

describe.each(THEME_IDS)("thème %s : contrastes AA (UI-02)", (id) => {
  const theme = THEMES[id];

  it.each(["text", "muted", "accent"] as const)("%s sur le fond et sur la surface", (key) => {
    expect(contrast(theme[key], theme.bg)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(theme[key], theme.surface)).toBeGreaterThanOrEqual(4.5);
  });

  it("texte des boutons sur l'accent", () => {
    expect(contrast(theme.onAccent, theme.accent)).toBeGreaterThanOrEqual(4.5);
  });

  it("bordure visible sur le fond (≥ 1,3, élément décoratif)", () => {
    expect(contrast(theme.line, theme.bg)).toBeGreaterThanOrEqual(1.3);
  });
});

describe("variables CSS", () => {
  it("expose les jetons --at-*", () => {
    expect(themeVars(THEMES.muslim)).toMatchObject({
      "--at-bg": "#0f181f",
      "--at-accent": "#ccbc9a",
      "--at-on-accent": "#17232d",
    });
  });

  it("une règle par thème, le portail par défaut sur :root", () => {
    const css = themeCss();
    expect(css.startsWith(":root{--at-bg:#0f1419;")).toBe(true);
    for (const id of THEME_IDS) expect(css).toContain(`[data-theme="${id}"]{`);
  });

  it.each(THEME_IDS)("police des titres du thème %s : déclarée et chargée", (id) => {
    const { variable, weight } = HEADINGS[id];
    const css = `--at-heading:var(${variable});--at-heading-weight:${weight};`;
    expect(themeCss()).toContain(`[data-heading="${id}"]{${css}}`);
    expect(readFileSync("src/theme/fonts.ts", "utf8")).toContain(`variable: "${variable}"`);
  });
});
