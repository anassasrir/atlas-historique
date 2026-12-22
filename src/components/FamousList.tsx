"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState, type Ref, type RefObject } from "react";
import { aliveIn, famousByDomain, type FamousFigure } from "@/lib/famous";
import { lifeText } from "@/lib/life";
import { yearText } from "@/lib/year-label";
import type { FigureRecord } from "@/lib/map-layers";
import { PanelShell } from "./PanelShell";

export interface FamousListProps {
  figures: readonly FigureRecord[];
  year: number;
  onOpen: (figure: FamousFigure) => void;
  onClose: () => void;
  ref?: Ref<HTMLElement>;
  titleRef?: RefObject<HTMLHeadingElement | null>;
  sheet?: boolean;
  topInset?: number;
  bottomInset?: number;
}

/**
 * Liste des personnages célèbres par domaine (sciences, médecine…), par date de naissance ; un
 * filtre garde les vivants de l'année choisie. Un clic ouvre la fiche et situe le personnage.
 */
export function FamousList({ figures, year, onOpen, ref, titleRef, ...p }: FamousListProps) {
  const t = useTranslations("map.famous");
  const locale = useLocale();
  const [aliveOnly, setAliveOnly] = useState(false);
  const groups = famousByDomain(figures, aliveOnly ? year : undefined);
  const count = groups.reduce((n, [, list]) => n + list.length, 0);

  return (
    <PanelShell
      ref={ref}
      titleRef={titleRef}
      testId="famous-list"
      label={t("listLabel")}
      title={t("button")}
      onClose={p.onClose}
      sheet={p.sheet}
      topInset={p.topInset}
      bottomInset={p.bottomInset}
    >
      <div className="flex items-center justify-between gap-2">
        <label className="text-text flex min-h-8 cursor-pointer items-center gap-2 text-xs">
          <input
            type="checkbox"
            data-testid="famous-alive"
            checked={aliveOnly}
            onChange={(event) => setAliveOnly(event.target.checked)}
            className="accent-[var(--at-accent)]"
          />
          {t("alive", { year })}
        </label>
        <span data-testid="famous-count" className="text-muted text-xs">
          {t("count", { count })}
        </span>
      </div>
      {count === 0 && <p className="text-muted text-xs">{t("none", { year })}</p>}
      {groups.map(([domain, list]) => (
        <section key={domain} aria-labelledby={`famous-${domain}`} data-domain={domain}>
          <h3 id={`famous-${domain}`} className="text-accent mb-1 text-xs font-semibold uppercase">
            {t(`domains.${domain}`)}
          </h3>
          <ul>
            {list.map((f) => {
              const alive = aliveIn(f, year);
              return (
                <li key={f.id}>
                  <button
                    type="button"
                    data-testid="famous-item"
                    data-slug={f.id}
                    aria-current={alive ? "true" : undefined}
                    onClick={() => onOpen(f)}
                    className="hover:bg-line/40 flex min-h-9 w-full items-center gap-2 rounded px-1 py-1 text-start"
                  >
                    <span className="min-w-0 flex-1 leading-tight">
                      <span
                        className={`block truncate text-[0.8rem] font-semibold ${alive ? "text-accent" : "text-text"}`}
                      >
                        {f.n}
                      </span>
                      {f.role && (
                        <span className="text-muted block truncate text-xs">{f.role}</span>
                      )}
                    </span>
                    <span className="text-muted shrink-0 text-xs" dir="ltr">
                      {lifeText(f.life, (y) => yearText(y, locale))}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </PanelShell>
  );
}
