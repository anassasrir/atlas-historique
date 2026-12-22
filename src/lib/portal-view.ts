import { useSyncExternalStore } from "react";

/** Vue du portail : atlas classés par région ou par religion. */
export type PortalView = "region" | "religion";

/**
 * Dernière vue choisie, gardée dans le navigateur : revenir au portail depuis un atlas la
 * rouvre. Partagée par la carte (ordinateur) et la liste (téléphone).
 */
export const VIEW_KEY = "portal-view";
const listeners = new Set<() => void>();
/** Vue de la page en cours, si le navigateur refuse le stockage. */
let inMemory: PortalView = "region";

export const viewStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  get(): PortalView {
    try {
      const stored = localStorage.getItem(VIEW_KEY);
      if (stored === "religion" || stored === "region") return stored;
    } catch {
      // Stockage refusé : la vue choisie sur cette page.
    }
    return inMemory;
  },
  set(view: PortalView) {
    inMemory = view;
    try {
      localStorage.setItem(VIEW_KEY, view);
    } catch {
      // Stockage refusé (navigation privée stricte) : la vue est gardée en mémoire.
    }
    listeners.forEach((listener) => listener());
  },
};

/** Vue du portail, lue après l'hydratation (le rendu serveur montre la vue par région). */
export function usePortalView(): PortalView {
  return useSyncExternalStore(viewStore.subscribe, viewStore.get, () => "region" as PortalView);
}
