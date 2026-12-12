/**
 * Icônes des calques (maquette 02), en médaillons d'après les modèles de l'utilisateur : disque
 * sombre cerclé d'une couleur par type. Épées croisées dorées (bataille), tour crénelée rouge
 * (siège), ancre bleue (bataille navale), arc turquoise (monument), point doré cerclé de crème
 * (ville), livre ouvert violet (personnage, sans figuration : décision 0005). Dessinées en SVG par le site, sans fichier à télécharger.
 */

/** Taille d'affichage (px CSS) ; l'image est dessinée au double pour les écrans denses. */
export const ICON_SIZE = 24;
export const ICON_PIXEL_RATIO = 2;

const DARK = "#1b1c18";
const LIGHT = "#e5e5e5";
export const ICON_COLORS = {
  battle: "#d9b155",
  siege: "#d64b35",
  naval: "#5b9bc8",
  monument: "#42a89c",
  city: "#f3efe1",
  figure: "#b48ad6",
} as const;

const svg = (body: string) => {
  const px = ICON_SIZE * ICON_PIXEL_RATIO;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${px}" height="${px}">${body}</svg>`;
};
/** Médaillon : disque sombre, anneau de couleur, motif au trait de la même couleur. */
const medallion = (color: string, glyph: string) =>
  svg(
    `<circle cx="12" cy="12" r="10.6" fill="${DARK}" stroke="${color}" stroke-width="1.6"/>` +
      `<g stroke="${color}" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">${glyph}</g>`,
  );

/** Épées croisées, gardes en bas, quillons en équerre en haut. */
const SWORDS =
  `<path fill="none" d="M7.5 7.5 16.5 16.5M16.5 7.5 7.5 16.5M7.5 9.7V7.5H9.7M14.3 7.5H16.5V9.7` +
  `M9 13.6 10.4 15M15 13.6 13.6 15"/>`;
/** Tour crénelée. */
const TOWER = `<path fill="${LIGHT}" d="M8.2 8.6H10V10.2H11.1V8.6H12.9V10.2H14V8.6H15.8V16H8.2Z"/>`;
/** Ancre : anneau, verge, jas et bras. */
const ANCHOR =
  `<path fill="none" d="M12 9V16.6M9.6 10.6H14.4M8 13.6Q8.6 16.6 12 16.6Q15.4 16.6 16 13.6"/>` +
  `<circle cx="12" cy="7.8" r="1.2" fill="none"/>`;
/** Arc brisé sur son socle. */
const ARCH =
  `<path fill="${LIGHT}" d="M9.6 15.6V12Q9.6 10.2 12 8.4Q14.4 10.2 14.4 12V15.6Z"/>` +
  `<path fill="none" d="M8.4 15.6H15.6"/>`;

/** Livre ouvert : deux pages et le dos. */
const BOOK =
  `<path fill="none" d="M12 9.2Q9.8 7.8 7.2 8.2V15.6Q9.8 15.2 12 16.6Q14.2 15.2 16.8 15.6V8.2Q14.2 7.8 12 9.2Z` +
  `M12 9.2V16.6"/>`;

export const MAP_ICONS = {
  "icon-battle": medallion(ICON_COLORS.battle, SWORDS),
  "icon-siege": medallion(ICON_COLORS.siege, TOWER),
  "icon-naval": medallion(ICON_COLORS.naval, ANCHOR),
  "icon-monument": medallion(ICON_COLORS.monument, ARCH),
  "icon-figure": medallion(ICON_COLORS.figure, BOOK),
  "icon-city": svg(
    `<circle cx="12" cy="12" r="7" fill="${DARK}" stroke="${ICON_COLORS.city}" stroke-width="1.8"/>` +
      `<circle cx="12" cy="12" r="2.8" fill="${ICON_COLORS.battle}"/>`,
  ),
} as const;
export type MapIcon = keyof typeof MAP_ICONS;

/** Adresse `data:` d'une icône, pour une image HTML ou MapLibre. */
export const iconUrl = (icon: MapIcon) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(MAP_ICONS[icon])}`;
