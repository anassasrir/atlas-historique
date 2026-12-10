import { defineRouting } from "next-intl/routing";

export const LOCALES = ["fr", "en", "ar"] as const;
export type Locale = (typeof LOCALES)[number];

/** Langues écrites de droite à gauche. */
const RTL: ReadonlySet<Locale> = new Set(["ar"]);

export function direction(locale: Locale): "ltr" | "rtl" {
  return RTL.has(locale) ? "rtl" : "ltr";
}

export const routing = defineRouting({
  locales: LOCALES,
  defaultLocale: "fr",
  // Toujours préfixer : /fr, /en, /ar (URL stables et partageables, hreflang simple).
  localePrefix: "always",
});
