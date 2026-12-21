/**
 * Polices (UI-01). Texte courant : Inter et IBM Plex Sans Arabic. Titres : une police par thème,
 * associée à son thème dans `HEADINGS` (themes.ts). next/font impose des appels littéraux ici.
 * Les polices propres à un atlas ne sont pas préchargées : seule celle de la page est téléchargée.
 */
import {
  Amiri,
  Aref_Ruqaa,
  Cinzel,
  Cormorant_Garamond,
  Federo,
  IBM_Plex_Sans_Arabic,
  Inter,
  Philosopher,
  Shippori_Mincho,
} from "next/font/google";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex-arabic",
  display: "swap",
});
/** Titres en arabe, sauf police arabe propre au thème. */
const amiri = Amiri({
  subsets: ["arabic"],
  weight: ["400", "700"],
  variable: "--font-amiri",
  display: "swap",
});

const cinzel = Cinzel({ subsets: ["latin"], variable: "--font-cinzel", display: "swap" });
const arefRuqaa = Aref_Ruqaa({
  subsets: ["arabic", "latin", "latin-ext"],
  weight: "400",
  variable: "--font-aref-ruqaa",
  display: "swap",
  preload: false,
});
const cormorant = Cormorant_Garamond({
  subsets: ["latin", "latin-ext"],
  weight: "500",
  variable: "--font-cormorant",
  display: "swap",
  preload: false,
});
const federo = Federo({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-federo",
  display: "swap",
  preload: false,
});
const philosopher = Philosopher({
  subsets: ["latin", "latin-ext"],
  weight: "400",
  variable: "--font-philosopher",
  display: "swap",
  preload: false,
});
const shippori = Shippori_Mincho({
  subsets: ["latin", "latin-ext"],
  weight: "400",
  variable: "--font-shippori",
  display: "swap",
  preload: false,
});

/** Classes à poser sur `<html>` : déclarent les variables CSS de toutes les polices. */
export const fontVariables = [
  inter,
  plexArabic,
  amiri,
  cinzel,
  arefRuqaa,
  cormorant,
  federo,
  philosopher,
  shippori,
]
  .map((font) => font.variable)
  .join(" ");
