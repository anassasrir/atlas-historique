"use client";

import { useTranslations } from "next-intl";
import { useCallback, useRef, useState, type ReactNode, type Ref, type RefObject } from "react";
import { sheetAfterDrag, type SheetSize } from "@/lib/use-media-query";
import { DragHandle, ResetPlace } from "./DragHandle";
import { useDraggable } from "./use-draggable";

/** Position de la fiche déplacée (ordinateur), commune aux fiches de dynastie et de personnage. */
const PANEL_OFFSET = "atlas.panelOffset";

export interface PanelShellProps {
  testId: string;
  /** Attributs `data-*` en plus (slug de la fiche…). */
  data?: Record<`data-${string}`, string>;
  /** Nom accessible de la fiche. */
  label: string;
  title: ReactNode;
  titleRef?: RefObject<HTMLHeadingElement | null>;
  ref?: Ref<HTMLElement>;
  onClose: () => void;
  /** Téléphone : feuille posée en bas (au-dessus de la frise), à poignée, mi-hauteur ou pleine. */
  sheet?: boolean;
  /** Haut de la fiche (px), sous les boutons des calques ; à défaut 0,75 rem. */
  topInset?: number;
  /** Hauteur du bandeau posé en bas de la carte (frise) : la fiche s'arrête au-dessus. */
  bottomInset?: number;
  /** Feuille : sections de la fiche (id de leur titre), en puces qui y mènent. */
  sections?: readonly { id: string; label: string }[];
  children: ReactNode;
}

/**
 * Enveloppe des fiches posées sur la carte (dynastie, personnage) : à droite sur ordinateur,
 * repliable sur son en-tête et déplaçable par sa poignée (position gardée) ; en feuille du bas sur téléphone, avec une poignée. Un appui sur la
 * poignée bascule entre mi-hauteur et pleine hauteur ; la glisser vers le haut l'agrandit, vers le
 * bas la réduit puis la ferme.
 */
export function PanelShell({ ref, titleRef, ...p }: PanelShellProps) {
  const t = useTranslations("map.panel");
  const [size, setSize] = useState<SheetSize>("half");
  const drag = useRef<number | null>(null);
  const [folded, setFolded] = useState(false);
  const move = useDraggable(PANEL_OFFSET, !p.sheet);
  const { ref: moveRef } = move;
  // Référence de la carte (mesure de la fiche) et de la poignée (bornes du déplacement).
  const setRef = useCallback(
    (el: HTMLElement | null) => {
      moveRef(el);
      if (typeof ref === "function") {
        const cleanup = ref(el);
        return () => {
          moveRef(null);
          if (typeof cleanup === "function") cleanup();
          else ref(null);
        };
      }
      if (ref) ref.current = el;
      return () => {
        moveRef(null);
        if (ref) ref.current = null;
      };
    },
    [ref, moveRef],
  );
  const inset = p.bottomInset ?? 0;
  const placement = p.sheet
    ? // Mi-hauteur : au-dessus de la frise, qui reste utilisable. Plein écran : par-dessus la frise.
      size === "full"
      ? { bottom: 0, height: "calc(100% - 0.5rem)" }
      : { bottom: inset, height: `min(50%, calc(100% - ${inset}px))` }
    : {
        top: p.topInset,
        maxHeight: `calc(100% - ${(p.topInset ?? 12) + 12}px - ${inset}px)`,
        ...move.style,
      };

  return (
    <aside
      ref={setRef}
      data-testid={p.testId}
      data-moved={move.moved || undefined}
      {...p.data}
      aria-label={p.label}
      data-sheet={p.sheet ? size : undefined}
      style={placement}
      className={`border-line bg-surface absolute z-40 flex flex-col border text-sm shadow-2xl ${
        p.sheet
          ? "inset-x-0 rounded-t-xl"
          : "end-3 top-3 w-[22rem] max-w-[calc(100%-1.5rem)] rounded-lg"
      }`}
    >
      {p.sheet && (
        <button
          type="button"
          data-testid="panel-handle"
          aria-label={size === "full" ? t("shrink") : t("expand")}
          onPointerDown={(event) => {
            drag.current = event.clientY;
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerUp={(event) => {
            if (drag.current === null) return;
            const next = sheetAfterDrag(size, event.clientY - drag.current);
            drag.current = null;
            if (next === "closed") p.onClose();
            else setSize(next);
          }}
          onPointerCancel={() => (drag.current = null)}
          className="flex h-6 w-full shrink-0 touch-none items-center justify-center"
        >
          <span aria-hidden="true" className="bg-line h-1.5 w-12 rounded-full" />
        </button>
      )}
      <header
        className={`border-line flex items-center gap-2 px-3 py-2 ${folded && !p.sheet ? "" : "border-b"}`}
      >
        {!p.sheet && (
          <DragHandle drag={move} label={t("move")} testId="panel-drag" className="-ms-1" />
        )}
        <h2
          ref={titleRef}
          tabIndex={-1}
          className="text-text min-w-0 flex-1 truncate font-semibold outline-none"
        >
          {p.title}
        </h2>
        {!p.sheet && <ResetPlace drag={move} label={t("reset")} testId="panel-reset" />}
        {!p.sheet && (
          <button
            type="button"
            data-testid="panel-fold"
            aria-expanded={!folded}
            onClick={() => setFolded(!folded)}
            aria-label={folded ? t("unfold") : t("fold")}
            title={folded ? t("unfold") : t("fold")}
            className="text-muted hover:text-text leading-none"
          >
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className={`size-5 transition-transform ${folded ? "" : "rotate-180"}`}
              fill="none"
            >
              <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="1.8" />
            </svg>
          </button>
        )}
        <button
          type="button"
          data-testid="panel-close"
          onClick={p.onClose}
          aria-label={t("close")}
          className={`text-muted hover:text-text -me-1 leading-none ${
            p.sheet ? "flex size-11 items-center justify-center text-2xl" : "text-xl"
          }`}
        >
          ×
        </button>
      </header>

      {p.sheet && p.sections && p.sections.length > 1 && (
        <nav
          aria-label={t("sections")}
          data-testid="panel-sections"
          className="border-line flex shrink-0 [scrollbar-width:none] gap-1.5 overflow-x-auto border-b px-3 py-2"
        >
          {p.sections.map((section) => (
            <button
              key={section.id}
              type="button"
              onClick={() =>
                document.getElementById(section.id)?.scrollIntoView({ block: "start" })
              }
              className="border-line bg-bg text-muted hover:text-text min-h-8 shrink-0 rounded-full border px-3 text-xs whitespace-nowrap"
            >
              {section.label}
            </button>
          ))}
        </nav>
      )}
      <div
        hidden={folded && !p.sheet}
        className="min-h-0 flex-1 [scrollbar-width:thin] [scrollbar-color:var(--at-line)_transparent] space-y-3 overflow-x-hidden overflow-y-auto p-3"
      >
        {p.children}
      </div>
    </aside>
  );
}
