/**
 * Classes partagées par toutes les pages : une seule définition pour les cartes et encadrés, au
 * lieu d'une constante recopiée dans chaque page.
 */
export const card = "border-line bg-surface rounded-lg border";

/** Largeurs de contenu : texte (listes, sources) ou large (fiches, portail, carte). */
export const PAGE_WIDTHS = {
  text: "max-w-5xl",
  wide: "max-w-7xl",
} as const;
export type PageWidth = keyof typeof PAGE_WIDTHS;
