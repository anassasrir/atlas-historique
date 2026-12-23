"use client";

import { useLocale, useTranslations } from "next-intl";
import {
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import type { Atlas } from "@/atlases/config";
import { ERAS, SPEED, eraAt, eraScale, nextYear } from "@/atlases/eras";
import { direction, type Locale } from "@/i18n/routing";
import { clampYear } from "@/lib/calendar";
import { COMPACT_QUERY, useMediaQuery } from "@/lib/use-media-query";
import { isolateLtr, shortKey, yearLabel } from "@/lib/year-label";
import { drivesTimeline, yearStep } from "@/lib/year-keys";

/**
 * Frise (v0.3.0), une seule barre comme la maquette 02 : lecture, année en double calendrier
 * (un clic permet de la saisir), curseur sur les grandes ères (une largeur égale par ère).
 * Clavier : flèches ±1 an, Page haut / Page bas ±10 ans, Début / Fin. Les flèches et Page
 * marchent aussi hors du curseur (après un clic sur la carte, dans la fiche…), voir `year-keys`.
 * L'année est un état du navigateur : la carte la suit sans appel serveur.
 */
export function Timeline({
  atlas,
  year,
  max,
  onYear,
}: {
  atlas: Atlas;
  year: number;
  max: number;
  onYear: (year: number) => void;
}) {
  const t = useTranslations("timeline");
  const tEras = useTranslations("eras");
  const tShort = useTranslations("erasShort");
  const rtl = direction(useLocale() as Locale) === "rtl";
  // Téléphone : année courte sur une ligne, ères en puces défilantes sous le curseur.
  const compact = useMediaQuery(COMPACT_QUERY);
  const [playing, setPlaying] = useState(false);
  // Saisie de l'année : `null` quand la ligne de l'année est affichée.
  const [draft, setDraft] = useState<string | null>(null);
  const track = useRef<HTMLDivElement>(null);
  const min = atlas.minYear;
  const eras = useMemo(() => ERAS[atlas.slug] ?? [], [atlas.slug]);
  const scale = useMemo(() => eraScale(eras, min, max), [eras, min, max]);
  const go = (value: number) => onYear(clampYear(value, min, max, year));

  // Lecture : une année toutes les 1000 / SPEED ms, arrêt au bout.
  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      const next = nextYear(year, max);
      if (next === null) setPlaying(false);
      else onYear(next);
    }, 1000 / SPEED);
    return () => clearTimeout(timer);
  }, [playing, year, max, onYear]);

  // Flèches et Page hors du curseur : la page, un bouton, la fiche… (pas les commandes qui s'en
  // servent déjà). Le curseur gère lui-même ses touches.
  const onWindowKey = useEffectEvent((event: globalThis.KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const step = yearStep(event.key, rtl);
    if (step === null || !drivesTimeline(event.target as Element | null)) return;
    event.preventDefault();
    go(year + step);
  });
  useEffect(() => {
    const listener = (event: globalThis.KeyboardEvent) => onWindowKey(event);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  const label = yearLabel(year, atlas.calendars);
  // En arabe, les nombres et intervalles sont isolés pour garder leur ordre (« 492-493 »).
  const values = rtl
    ? Object.fromEntries(Object.entries(label.values).map(([k, v]) => [k, isolateLtr(v)]))
    : label.values;
  const line = compact
    ? t(shortKey(label.key), values)
    : t(label.key, {
        ...values,
        century: t("century", label.centuryValues),
        ...(label.hijriCenturyValues
          ? { hijriCentury: t("hijriCentury", label.hijriCenturyValues) }
          : {}),
      });
  const era = eraAt(eras, year);

  const position = scale.position(year) * 100;
  const count = scale.segments.length;
  const eraIndex = scale.segments.findIndex((s) => s.era.id === era?.id);

  // Pointeur : position sur la barre (dans le sens de lecture) → année.
  const fromPointer = (event: PointerEvent<HTMLDivElement>) => {
    const rect = track.current!.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    go(scale.yearAt(rtl ? 1 - x : x));
  };
  const onKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = yearStep(event.key, rtl);
    if (step !== null) go(year + step);
    else if (event.key === "Home") go(min);
    else if (event.key === "End") go(max);
    else return;
    event.preventDefault();
  };

  return (
    <section
      aria-label={t("label")}
      className={
        compact
          ? "px-2 pt-2 pb-1"
          : "px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:px-3 sm:pb-3"
      }
    >
      <div className="border-line bg-surface/90 mx-auto flex max-w-7xl items-center gap-2 rounded-lg border px-2 py-1.5 shadow-xl backdrop-blur sm:gap-4 sm:px-4 sm:py-2">
        <button
          type="button"
          data-testid="play"
          aria-pressed={playing}
          aria-label={playing ? t("pause") : t("play")}
          title={playing ? t("pause") : t("play")}
          onClick={() => {
            if (!playing && year >= max) onYear(min);
            setPlaying(!playing);
          }}
          className="text-accent hover:text-text flex size-11 shrink-0 items-center justify-center sm:size-auto"
        >
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="size-7 rtl:-scale-x-100"
            fill="currentColor"
          >
            {playing ? (
              <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />
            ) : (
              <path d="M7 4.5v15l12-7.5z" />
            )}
          </svg>
        </button>

        <div className="min-w-0 flex-1">
          {draft === null ? (
            <button
              type="button"
              data-testid="year-line"
              title={t("editYear")}
              onClick={() => setDraft(String(year))}
              className="text-text hover:text-accent block w-full text-center text-sm font-semibold"
            >
              {line}
            </button>
          ) : (
            <form
              className="flex justify-center"
              onSubmit={(event) => {
                event.preventDefault();
                go(Number.parseInt(draft, 10));
                setDraft(null);
              }}
            >
              <label htmlFor="annee" className="sr-only">
                {t("inputLabel")}
              </label>
              <input
                id="annee"
                name="annee"
                type="number"
                min={min}
                max={max}
                autoFocus
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onBlur={() => setDraft(null)}
                onKeyDown={(event) => event.key === "Escape" && setDraft(null)}
                className="border-accent bg-bg text-text w-28 rounded border px-2 text-center text-sm"
              />
            </form>
          )}

          <div
            ref={track}
            role="slider"
            tabIndex={0}
            data-testid="year-slider"
            aria-label={t("slider")}
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuenow={year}
            aria-valuetext={line}
            onKeyDown={onKey}
            onPointerDown={(event) => {
              // Pas de sélection ni de glisser-déposer du navigateur : un texte déjà sélectionné
              // (dans la fiche…) partait en glisser-déposer et le curseur restait bloqué.
              event.preventDefault();
              window.getSelection()?.removeAllRanges();
              event.currentTarget.focus();
              event.currentTarget.setPointerCapture(event.pointerId);
              fromPointer(event);
            }}
            onDragStart={(event) => event.preventDefault()}
            onPointerMove={(event) => event.buttons === 1 && fromPointer(event)}
            className="focus-visible:outline-accent relative mt-1 h-8 cursor-pointer touch-none rounded select-none [-webkit-user-drag:none] focus-visible:outline-2 sm:h-5 [&_*]:[-webkit-user-drag:none]"
          >
            <div className="bg-line absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded" />
            <div
              className="bg-accent absolute top-1/2 h-1 -translate-y-1/2 rounded"
              style={{ insetInlineStart: 0, width: `${position}%` }}
            />
            {scale.segments.slice(1).map((s, i) => (
              <span
                key={s.era.id}
                aria-hidden="true"
                className="bg-muted/60 absolute top-1/2 h-3 w-px -translate-y-1/2"
                style={{ insetInlineStart: `${((i + 1) / count) * 100}%` }}
              />
            ))}
            <span
              aria-hidden="true"
              className="bg-accent ring-surface absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full shadow ring-2 rtl:translate-x-1/2"
              style={{ insetInlineStart: `${position}%` }}
            />
          </div>

          {/* Grandes ères sous la barre, nom court ; nom complet au survol ; un clic y mène. */}
          <div className="relative hidden h-4 sm:block">
            {scale.segments.map((s, i) => {
              const active = s.era.id === era?.id;
              return (
                <button
                  key={s.era.id}
                  type="button"
                  tabIndex={-1}
                  data-testid={active ? "era" : undefined}
                  title={tEras(`${atlas.slug}.${s.era.id}`)}
                  onClick={() => go(s.from)}
                  className={`absolute top-0 max-w-[12.5%] -translate-x-1/2 truncate text-[11px] leading-4 rtl:translate-x-1/2 ${
                    active ? "text-accent font-semibold" : "text-muted hover:text-text"
                  }`}
                  style={{ insetInlineStart: `${((i + 0.5) / count) * 100}%` }}
                >
                  {tShort(`${atlas.slug}.${s.era.id}`)}
                </button>
              );
            })}
          </div>
          {compact && era && (
            // Téléphone : l'ère en cours entre deux flèches, sans défilement de côté.
            <div data-testid="era-step" className="mt-1 flex items-center gap-1">
              <button
                type="button"
                data-testid="era-prev"
                aria-label={t("prevEra")}
                disabled={eraIndex <= 0}
                onClick={() => go(scale.segments[eraIndex - 1]!.from)}
                className="text-muted hover:text-text flex size-9 shrink-0 items-center justify-center disabled:opacity-30"
              >
                <span aria-hidden="true" className="text-lg rtl:rotate-180">
                  ‹
                </span>
              </button>
              <span
                aria-current="true"
                title={tEras(`${atlas.slug}.${era.id}`)}
                className="text-accent min-w-0 flex-1 truncate text-center text-xs font-semibold"
              >
                {tShort(`${atlas.slug}.${era.id}`)}
              </span>
              <button
                type="button"
                data-testid="era-next"
                aria-label={t("nextEra")}
                disabled={eraIndex >= count - 1}
                onClick={() => go(scale.segments[eraIndex + 1]!.from)}
                className="text-muted hover:text-text flex size-9 shrink-0 items-center justify-center disabled:opacity-30"
              >
                <span aria-hidden="true" className="text-lg rtl:rotate-180">
                  ›
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
