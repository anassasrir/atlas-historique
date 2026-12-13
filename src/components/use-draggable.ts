"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { clampOffset, keyOffset, ORIGIN, usePanelOffset, type Offset } from "@/lib/panel-offset";

/** Émis quand un panneau a bougé : la carte remesure ce que ses noms doivent éviter. */
export const PANEL_MOVED = "atlas:panel-moved";

/**
 * Panneau déplaçable de la carte (bureau) : légende, fiche, barre des calques, frise. Renvoie la
 * référence à poser sur le panneau, son style (translation), les gestionnaires de la poignée
 * (souris, toucher, flèches) et la remise en place. Position gardée dans le navigateur sous `key`,
 * toujours ramenée dans le cadre de la carte ; désactivé (origine) quand `enabled` est faux.
 */
export function useDraggable(key: string, enabled: boolean) {
  const [saved, save] = usePanelOffset(key);
  const [drag, setDrag] = useState<Offset | null>(null);
  const offset = enabled ? (drag ?? saved) : ORIGIN;
  const node = useRef<HTMLElement | null>(null);
  const start = useRef<{ x: number; y: number; base: Offset } | null>(null);

  const clamp = useCallback((next: Offset): Offset => {
    const el = node.current;
    const frame = el?.offsetParent as HTMLElement | null | undefined;
    if (!el || !frame) return next;
    return clampOffset(
      next,
      { x: el.offsetLeft, y: el.offsetTop },
      { width: el.offsetWidth, height: el.offsetHeight },
      { width: frame.clientWidth, height: frame.clientHeight },
    );
  }, []);

  // Cadre redimensionné : le panneau revient dans la carte.
  useEffect(() => {
    const frame = node.current?.offsetParent;
    if (!enabled || !frame) return;
    const observer = new ResizeObserver(() => {
      if (start.current) return;
      const kept = clamp(saved);
      if (kept.x !== saved.x || kept.y !== saved.y) save(kept);
    });
    observer.observe(frame);
    return () => observer.disconnect();
  }, [enabled, saved, save, clamp]);

  // Après chaque déplacement rendu, la carte remesure les obstacles de ses noms.
  useEffect(() => {
    const frame = requestAnimationFrame(() => window.dispatchEvent(new Event(PANEL_MOVED)));
    return () => cancelAnimationFrame(frame);
  }, [offset.x, offset.y]);

  const handle = {
    "data-own-keys": true,
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
      if (e.button !== 0) return;
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      start.current = { x: e.clientX, y: e.clientY, base: offset };
    },
    onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
      const s = start.current;
      if (!s) return;
      setDrag(clamp({ x: s.base.x + e.clientX - s.x, y: s.base.y + e.clientY - s.y }));
    },
    onPointerUp: () => {
      if (!start.current) return;
      start.current = null;
      if (drag) save(drag);
      setDrag(null);
    },
    onPointerCancel: () => {
      start.current = null;
      setDrag(null);
    },
    onKeyDown: (e: React.KeyboardEvent<HTMLElement>) => {
      const next = keyOffset(offset, e.key, e.shiftKey);
      if (!next) return;
      e.preventDefault();
      save(clamp(next));
    },
  };

  const moved = offset.x !== 0 || offset.y !== 0;
  const style: CSSProperties | undefined = moved
    ? { transform: `translate(${offset.x}px, ${offset.y}px)` }
    : undefined;
  const ref = useCallback((el: HTMLElement | null) => {
    node.current = el;
  }, []);
  return { ref, style, moved, dragging: drag !== null, handle, reset: () => save(ORIGIN) };
}
