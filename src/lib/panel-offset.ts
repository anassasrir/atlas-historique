import { useCallback, useSyncExternalStore } from "react";
import { LOCAL_EVENT, subscribeFlags } from "./use-stored-flag";

/**
 * Position d'un panneau déplaçable de la carte (légende…) : décalage en pixels écran depuis sa place
 * par défaut, gardé d'une visite à l'autre. Le décalage est toujours ramené dans le cadre de la
 * carte, pour qu'un panneau ne se perde pas hors de l'écran après un redimensionnement.
 */
export interface Offset {
  x: number;
  y: number;
}

export const ORIGIN: Offset = { x: 0, y: 0 };

/** Pas d'un déplacement au clavier (flèches), en pixels ; Maj multiplie par 4. */
export const KEY_STEP = 16;

/**
 * Ramène un décalage dans le cadre : le panneau, placé à `home` (coin haut gauche, en pixels dans
 * le cadre) et de taille `size`, reste entièrement visible avec une marge. Sur un axe où il ne
 * tient pas avec ses marges (frise de toute la largeur), il reste collé au bord, sans marge.
 */
export function clampOffset(
  offset: Offset,
  home: Offset,
  size: { width: number; height: number },
  frame: { width: number; height: number },
  margin = 8,
): Offset {
  const axis = (v: number, start: number, length: number, room: number) => {
    let min = margin - start;
    let max = room - margin - length - start;
    if (max < min) {
      min = -start;
      max = Math.max(room - length - start, min);
    }
    return Math.round(Math.min(Math.max(v, min), max));
  };
  return {
    x: axis(offset.x, home.x, size.width, frame.width),
    y: axis(offset.y, home.y, size.height, frame.height),
  };
}

/** Décalage produit par une flèche du clavier ; `null` pour une autre touche. */
export function keyOffset(offset: Offset, key: string, shift: boolean): Offset | null {
  const step = KEY_STEP * (shift ? 4 : 1);
  switch (key) {
    case "ArrowLeft":
      return { x: offset.x - step, y: offset.y };
    case "ArrowRight":
      return { x: offset.x + step, y: offset.y };
    case "ArrowUp":
      return { x: offset.x, y: offset.y - step };
    case "ArrowDown":
      return { x: offset.x, y: offset.y + step };
    default:
      return null;
  }
}

/** Lit un décalage enregistré ; l'origine s'il est absent, illisible ou si le stockage est refusé. */
export function readOffset(key: string): Offset {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return ORIGIN;
    const value = JSON.parse(raw) as Partial<Offset>;
    return Number.isFinite(value.x) && Number.isFinite(value.y)
      ? { x: value.x!, y: value.y! }
      : ORIGIN;
  } catch {
    return ORIGIN;
  }
}

/** Enregistre un décalage (l'origine efface l'entrée) et prévient les composants de l'onglet. */
export function writeOffset(key: string, offset: Offset): void {
  try {
    if (offset.x === 0 && offset.y === 0) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, JSON.stringify(offset));
  } catch {
    // Stockage refusé : la position reste celle de la session.
  }
  window.dispatchEvent(new Event(LOCAL_EVENT));
}

/** Instantané stable pour `useSyncExternalStore` : même objet tant que la valeur ne change pas. */
const snapshots = new Map<string, { raw: string; value: Offset }>();
export function offsetSnapshot(key: string): Offset {
  const value = readOffset(key);
  const raw = `${value.x},${value.y}`;
  const last = snapshots.get(key);
  if (last?.raw === raw) return last.value;
  snapshots.set(key, { raw, value });
  return value;
}

/** Décalage d'un panneau gardé dans le navigateur ; l'origine au rendu serveur. */
export function usePanelOffset(key: string): [Offset, (next: Offset) => void] {
  const value = useSyncExternalStore(
    subscribeFlags,
    () => offsetSnapshot(key),
    () => ORIGIN,
  );
  const set = useCallback((next: Offset) => writeOffset(key, next), [key]);
  return [value, set];
}
