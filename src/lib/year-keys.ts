/**
 * Clavier de la frise : les flèches et Page haut / Page bas déplacent l'année même quand le
 * focus n'est pas sur le curseur (après un clic sur la carte, dans la fiche, ou une fois la
 * fiche fermée). Les commandes qui se servent elles-mêmes des flèches (champs, curseurs, carte
 * atteinte au clavier) les gardent.
 */

/** Pas en années d'une touche, dans le sens de lecture ; `null` si la touche n'en est pas un. */
export function yearStep(key: string, rtl: boolean): number | null {
  const steps: Record<string, number> = {
    [rtl ? "ArrowLeft" : "ArrowRight"]: 1,
    ArrowUp: 1,
    [rtl ? "ArrowRight" : "ArrowLeft"]: -1,
    ArrowDown: -1,
    PageUp: 10,
    PageDown: -10,
  };
  return steps[key] ?? null;
}

/** Ces éléments utilisent déjà les flèches (`data-own-keys` : poignée de la légende déplaçable). */
const OWN_KEYS =
  'input, textarea, select, [contenteditable="true"], [role="slider"], [role="spinbutton"], [role="listbox"], [role="menu"], canvas, [data-own-keys]';

/**
 * Une touche reçue par cet élément pilote-t-elle la frise ? Oui partout, sauf sur une commande
 * qui se sert des flèches. `data-year-keys` rend la main à la frise (curseur des règnes de la
 * fiche, qui s'arrêterait sinon aux dates de la dynastie).
 */
export function drivesTimeline(target: Pick<Element, "closest"> | null): boolean {
  if (!target) return true;
  if (target.closest("[data-year-keys]")) return true;
  return !target.closest(OWN_KEYS);
}
