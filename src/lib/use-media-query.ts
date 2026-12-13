/**
 * Requêtes média côté client (disposition adaptative, plan 2026-12-13) : la carte passe en
 * disposition « compacte » (tiroir, feuille du bas, infobulle posée) sous 768 px de large.
 */
import { useMemo, useSyncExternalStore } from "react";

/** Écrans compacts : téléphones, et tablettes étroites à la verticale. */
export const COMPACT_QUERY = "(max-width: 767px)";

/** Abonnement à une requête média ; `false` côté serveur (rendu bureau, puis ajusté). */
export function subscribeMedia(query: string) {
  return (onChange: () => void) => {
    const list = window.matchMedia(query);
    list.addEventListener("change", onChange);
    return () => list.removeEventListener("change", onChange);
  };
}

export function useMediaQuery(query: string): boolean {
  const subscribe = useMemo(() => subscribeMedia(query), [query]);
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/**
 * Hauteur de la feuille du bas après un glissement de la poignée (px, vers le bas positif) :
 * vers le haut, plein écran ; vers le bas, moitié puis fermeture ; un simple appui bascule.
 */
export type SheetSize = "half" | "full";
export function sheetAfterDrag(size: SheetSize, dy: number): SheetSize | "closed" {
  const THRESHOLD = 40;
  if (Math.abs(dy) < 6) return size === "half" ? "full" : "half";
  if (dy <= -THRESHOLD) return "full";
  if (dy >= THRESHOLD) return size === "full" ? "half" : "closed";
  return size;
}
