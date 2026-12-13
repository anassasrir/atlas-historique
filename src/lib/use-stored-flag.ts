import { useCallback, useSyncExternalStore } from "react";

/** Événement émis dans l'onglet courant (l'événement `storage` ne vient que des autres onglets). */
export const LOCAL_EVENT = "atlas:stored-flag";

/** Abonnement aux changements de drapeaux (autres onglets et onglet courant). */
export function subscribeFlags(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(LOCAL_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(LOCAL_EVENT, onChange);
  };
}

/** Lit un drapeau du navigateur ; `false` si absent ou si le stockage est indisponible. */
export function readFlag(key: string): boolean {
  try {
    return window.localStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}

/** Écrit un drapeau du navigateur et prévient les composants abonnés de l'onglet. */
export function writeFlag(key: string, value: boolean): void {
  try {
    window.localStorage.setItem(key, value ? "1" : "0");
  } catch {
    // Stockage refusé (navigation privée stricte) : l'état reste celui de la session.
  }
  window.dispatchEvent(new Event(LOCAL_EVENT));
}

/** Drapeau gardé d'une visite à l'autre (repli de la légende…), `false` au rendu serveur. */
export function useStoredFlag(key: string): [boolean, (value: boolean) => void] {
  const value = useSyncExternalStore(
    subscribeFlags,
    () => readFlag(key),
    () => false,
  );
  const set = useCallback((next: boolean) => writeFlag(key, next), [key]);
  return [value, set];
}
