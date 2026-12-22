"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

/** Une commande de la barre : icône au-dessus de son nom, cible de 44 px au moins. */
function Tool({
  testId,
  label,
  pressed,
  controls,
  onClick,
  children,
}: {
  testId: string;
  label: string;
  pressed?: boolean;
  controls?: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      data-testid={testId}
      aria-expanded={pressed}
      aria-controls={controls}
      onClick={onClick}
      className={`flex min-h-12 flex-1 flex-col items-center justify-center gap-0.5 rounded-md text-[11px] font-medium ${
        pressed ? "text-accent" : "text-muted hover:text-text"
      }`}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5" fill="none">
        {children}
      </svg>
      {label}
    </button>
  );
}

const STROKE = { stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round" } as const;

/**
 * Barre d'outils de la carte sur téléphone, sous la frise et à portée de pouce : afficher ou
 * replier la frise, calques, légende, recherche.
 */
export function MapToolbar({
  timeline,
  layers,
  legend,
  onTimeline,
  onLayers,
  onLegend,
  onSearch,
}: {
  timeline: boolean;
  layers: boolean;
  legend: boolean;
  onTimeline: () => void;
  onLayers: () => void;
  onLegend: () => void;
  onSearch: () => void;
}) {
  const t = useTranslations("map");
  return (
    <nav
      aria-label={t("toolbar.label")}
      data-testid="map-toolbar"
      className="border-line bg-surface flex border-t px-1 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))]"
    >
      <Tool testId="toolbar-year" label={t("toolbar.year")} pressed={timeline} onClick={onTimeline}>
        <circle cx="12" cy="12" r="8.5" {...STROKE} />
        <path d="M12 7.5V12l3 2" {...STROKE} />
      </Tool>
      <Tool
        testId="layers-toggle"
        label={t("layers.toggle")}
        pressed={layers}
        controls="map-layers"
        onClick={onLayers}
      >
        <path d="M12 4l8 4-8 4-8-4zM4 12l8 4 8-4M4 16l8 4 8-4" {...STROKE} strokeLinejoin="round" />
      </Tool>
      <Tool testId="legend-toggle" label={t("legendToggle")} pressed={legend} onClick={onLegend}>
        <path d="M4 7h2M4 12h2M4 17h2M9 7h11M9 12h11M9 17h11" {...STROKE} />
      </Tool>
      <Tool testId="toolbar-search" label={t("toolbar.search")} onClick={onSearch}>
        <circle cx="11" cy="11" r="6.5" {...STROKE} />
        <path d="M16 16l4.5 4.5" {...STROKE} />
      </Tool>
    </nav>
  );
}
