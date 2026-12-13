"use client";

import type { useDraggable } from "./use-draggable";

type Draggable = ReturnType<typeof useDraggable>;

/** Poignée ⋮⋮ d'un panneau déplaçable : glisser, ou flèches une fois sélectionnée. */
export function DragHandle({
  drag,
  label,
  testId,
  className = "",
}: {
  drag: Draggable;
  label: string;
  testId: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      data-testid={testId}
      {...drag.handle}
      aria-label={label}
      title={label}
      className={`text-muted hover:text-text touch-none leading-none ${
        drag.dragging ? "cursor-grabbing" : "cursor-grab"
      } ${className}`}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5" fill="currentColor">
        {[6, 12, 18].flatMap((y) =>
          [9, 15].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.6" />),
        )}
      </svg>
    </button>
  );
}

/** Bouton ↺ qui remet un panneau déplacé à sa place (affiché seulement s'il a bougé). */
export function ResetPlace({
  drag,
  label,
  testId,
  className = "",
}: {
  drag: Draggable;
  label: string;
  testId: string;
  className?: string;
}) {
  if (!drag.moved) return null;
  return (
    <button
      type="button"
      data-testid={testId}
      onClick={drag.reset}
      aria-label={label}
      title={label}
      className={`text-muted hover:text-text leading-none ${className}`}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5" fill="none">
        <path
          d="M5 12a7 7 0 1 0 2.05-4.95M5 4v4h4"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    </button>
  );
}
