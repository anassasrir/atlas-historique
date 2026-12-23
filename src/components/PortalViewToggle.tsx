"use client";

import { useTranslations } from "next-intl";
import { usePortalView, viewStore, type PortalView } from "@/lib/portal-view";

const VIEWS: readonly PortalView[] = ["region", "religion"];

/** Choix de la vue du portail (par région, par religion), commun à la carte et à la liste. */
export function PortalViewToggle({
  onChange,
  className = "",
  testId = "portal-view",
}: {
  onChange?: (view: PortalView) => void;
  className?: string;
  /** Préfixe des boutons pour les tests : la carte et la liste sont toutes deux dans la page. */
  testId?: string;
}) {
  const t = useTranslations();
  const view = usePortalView();
  return (
    <div
      role="group"
      aria-label={t("portal.sortBy")}
      className={`border-accent/60 bg-surface inline-flex rounded-md border p-1 ${className}`}
    >
      {VIEWS.map((id) => (
        <button
          key={id}
          type="button"
          aria-pressed={view === id}
          data-testid={`${testId}-${id}`}
          onClick={() => {
            onChange?.(id);
            viewStore.set(id);
          }}
          className={`min-h-9 flex-1 rounded px-4 py-1.5 whitespace-nowrap motion-safe:transition-colors ${
            view === id ? "bg-accent text-on-accent font-semibold" : "text-muted hover:text-text"
          }`}
        >
          {t(`portal.view.${id}`)}
        </button>
      ))}
    </div>
  );
}
