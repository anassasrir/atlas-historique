/**
 * Classes partagées par toutes les pages : une seule définition pour les cartes et encadrés, au
 * lieu d'une constante recopiée dans chaque page.
 */
export const card = "border-line bg-surface rounded-lg border";

/** Commande de l'en-tête (accueil, langues, recherche) : même cadre pour toutes. */
export const control = "border-line bg-bg/60 rounded-md border text-sm";

/** Bouton principal (« Situer sur la carte », « Explorer l'atlas »). */
export const primaryButton =
  "bg-accent text-on-accent inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 py-2 font-semibold hover:opacity-90";

/** Largeurs de contenu : texte (listes, sources) ou large (fiches, portail, carte). */
export const PAGE_WIDTHS = {
  text: "max-w-5xl",
  wide: "max-w-7xl",
} as const;
export type PageWidth = keyof typeof PAGE_WIDTHS;
