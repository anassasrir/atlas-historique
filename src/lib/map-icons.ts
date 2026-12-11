/**
 * Icônes des calques (maquette 02) : épées croisées pour une bataille, ancre pour une bataille
 * navale, coupole pour un monument. Dessinées en SVG par le site (aucun fichier à télécharger),
 * claires sur un contour sombre pour rester lisibles sur toutes les couleurs de territoire.
 */

/** Taille d'affichage (px CSS) ; l'image est dessinée au double pour les écrans denses. */
export const ICON_SIZE = 22;
export const ICON_PIXEL_RATIO = 2;

const OUTLINE = "#0f181f";

/** Épées croisées : lames, gardes et poignées. */
const SWORDS =
  "M4 4 17 17M20 4 7 17M14.5 19.5 19.5 14.5M4.5 14.5 9.5 19.5M17 17 20.5 20.5M7 17 3.5 20.5";
/** Ancre : anneau, verge, jas et bras. */
const ANCHOR = "M12 7V20M8 10H16M5 14Q6 20 12 20Q18 20 19 14M12 3A2 2 0 1 0 12 7A2 2 0 1 0 12 3";
/** Coupole sur sa base, avec son croissant de faîte. */
const DOME = "M6 14Q6 7.5 12 6.5Q18 7.5 18 14ZM5 14H19V20H5ZM12 6.5V3";

const svg = (body: string) => {
  const px = ICON_SIZE * ICON_PIXEL_RATIO;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${px}" height="${px}">${body}</svg>`;
};
const stroked = (d: string, color: string) =>
  svg(
    `<g fill="none" stroke-linecap="round" stroke-linejoin="round">` +
      `<path d="${d}" stroke="${OUTLINE}" stroke-opacity="0.85" stroke-width="4.5"/>` +
      `<path d="${d}" stroke="${color}" stroke-width="2"/></g>`,
  );

export const MAP_ICONS = {
  "icon-battle": stroked(SWORDS, "#f0e2bf"),
  "icon-naval": stroked(ANCHOR, "#a9cfe6"),
  "icon-monument": svg(
    `<path d="${DOME}" fill="#e8d9b5" stroke="${OUTLINE}" stroke-width="1.5" stroke-linejoin="round"/>`,
  ),
} as const;
export type MapIcon = keyof typeof MAP_ICONS;

/** Adresse `data:` d'une icône, pour une image HTML ou MapLibre. */
export const iconUrl = (icon: MapIcon) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(MAP_ICONS[icon])}`;
