"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { yearText } from "@/lib/year-label";

/**
 * Année demandée hors de la période de l'atlas (ticket 89) : la carte s'ouvre à l'année la plus
 * proche, et ce bandeau le dit au lieu de changer l'année sans prévenir.
 */
export function PeriodNotice({
  atlas,
  requested,
  shown,
}: {
  atlas: string;
  requested: number;
  shown: number;
}) {
  const t = useTranslations("atlas");
  const locale = useLocale();
  const [open, setOpen] = useState(true);
  if (!open) return null;

  return (
    <div className="px-2 pt-2 sm:px-3">
      <p
        role="status"
        data-testid="period-notice"
        className="border-line bg-surface/90 mx-auto flex max-w-7xl items-center justify-between gap-3 rounded-lg border px-3 py-2 text-sm shadow-xl backdrop-blur"
      >
        <span>
          {t("outOfPeriod", {
            atlas,
            requested: yearText(requested, locale),
            shown: yearText(shown, locale),
          })}
        </span>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label={t("dismiss")}
          className="text-muted hover:text-text flex size-8 shrink-0 items-center justify-center"
        >
          ×
        </button>
      </p>
    </div>
  );
}
