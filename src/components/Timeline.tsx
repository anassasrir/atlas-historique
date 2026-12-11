"use client";

import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import type { Atlas } from "@/atlases/config";
import { ERAS, SPEEDS, eraAt, eraBands, fraction, nextYear } from "@/atlases/eras";
import { direction, type Locale } from "@/i18n/routing";
import { clampYear } from "@/lib/calendar";
import { isolateLtr, yearLabel } from "@/lib/year-label";

/**
 * Frise (v0.3.0) : curseur de 610 à aujourd'hui, lecture automatique, pas de ±1 et ±10 ans,
 * saisie directe et repères des grandes ères. L'année est un état du navigateur : la carte la
 * suit sans appel serveur. Sans JavaScript, le formulaire « Aller » recharge la page.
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
  const rtl = direction(useLocale() as Locale) === "rtl";
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<number>(SPEEDS[1]);
  // Saisie en cours dans le champ ; `null` : le champ affiche l'année courante.
  const [draft, setDraft] = useState<string | null>(null);
  const min = atlas.minYear;
  const eras = ERAS[atlas.slug] ?? [];
  const clamp = (value: number) => clampYear(value, min, max, year);
  // Action de l'utilisateur : la saisie en cours est abandonnée au profit de la nouvelle année.
  const go = (value: number) => {
    setDraft(null);
    onYear(clamp(value));
  };

  // Lecture : une année toutes les 1000 / speed ms, arrêt au bout.
  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      const next = nextYear(year, max);
      if (next === null) setPlaying(false);
      else onYear(next);
    }, 1000 / speed);
    return () => clearTimeout(timer);
  }, [playing, year, speed, max, onYear]);

  const label = yearLabel(year, atlas.calendars);
  // En arabe, les nombres et intervalles sont isolés pour garder leur ordre (« 492-493 »).
  const values = rtl
    ? Object.fromEntries(Object.entries(label.values).map(([k, v]) => [k, isolateLtr(v)]))
    : label.values;
  const line = t(label.key, { ...values, century: t("century", label.centuryValues) });
  const era = eraAt(eras, year);
  const steps = [
    { delta: -10, key: "minus10" },
    { delta: -1, key: "minus1" },
    { delta: 1, key: "plus1" },
    { delta: 10, key: "plus10" },
  ] as const;
  const button = "border-line rounded-md border px-3 py-1 text-sm";

  return (
    <section aria-label={t("label")} className="border-line bg-surface border-t px-6 py-4">
      <p data-testid="year-line" className="font-heading text-text text-center text-lg sm:text-xl">
        {line}
      </p>
      <p data-testid="era" className="text-accent mt-1 min-h-5 text-center text-sm">
        {era ? tEras(`${atlas.slug}.${era.id}`) : ""}
      </p>

      <div className="mx-auto mt-3 max-w-5xl">
        <input
          type="range"
          data-testid="year-slider"
          aria-label={t("slider")}
          aria-valuetext={line}
          min={min}
          max={max}
          step={1}
          value={year}
          onChange={(event) => go(Number(event.target.value))}
          className="accent-accent w-full cursor-pointer"
        />
        {/* Repères des ères : bandes alternées sous le curseur, nom au survol. */}
        <div aria-hidden="true" className="relative mt-1 h-5">
          {eraBands(eras, min, max).map(({ era: band, start, width }, i) => (
            <button
              key={band.id}
              type="button"
              tabIndex={-1}
              title={tEras(`${atlas.slug}.${band.id}`)}
              onClick={() => go(band.from)}
              className={`absolute top-0 h-full overflow-hidden border-s px-1 text-start text-[10px] leading-5 whitespace-nowrap ${
                band.id === era?.id
                  ? "bg-accent/25 text-text border-accent"
                  : "text-muted border-line"
              } ${i % 2 ? "bg-bg/40" : ""}`}
              style={{ insetInlineStart: `${start * 100}%`, width: `${width * 100}%` }}
            >
              {tEras(`${atlas.slug}.${band.id}`)}
            </button>
          ))}
          <span
            className="bg-text absolute top-0 h-full w-px"
            style={{ insetInlineStart: `${fraction(year, min, max) * 100}%` }}
          />
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          data-testid="play"
          aria-pressed={playing}
          onClick={() => {
            if (!playing && year >= max) onYear(min);
            setPlaying(!playing);
          }}
          className="bg-accent text-on-accent min-w-20 rounded-md px-3 py-1 text-sm font-semibold"
        >
          {playing ? t("pause") : t("play")}
        </button>
        <label className="text-muted flex items-center gap-1 text-sm">
          <span className="sr-only">{t("speed")}</span>
          <select
            value={speed}
            onChange={(event) => setSpeed(Number(event.target.value))}
            className="border-line bg-bg text-text rounded-md border px-1 py-1"
            aria-label={t("speed")}
          >
            {SPEEDS.map((s) => (
              <option key={s} value={s}>
                {t("speedValue", { n: s })}
              </option>
            ))}
          </select>
        </label>
        {steps.map(({ delta, key }) => {
          const target = clamp(year + delta);
          return (
            <button
              key={key}
              type="button"
              disabled={target === year}
              onClick={() => go(target)}
              className={`${button} ${
                target === year ? "text-muted opacity-50" : "text-text hover:border-accent"
              }`}
            >
              {t(key)}
            </button>
          );
        })}
        <form
          method="get"
          className="flex items-center gap-2 ps-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (draft !== null) go(Number.parseInt(draft, 10));
          }}
        >
          <label htmlFor="annee" className="text-muted text-sm">
            {t("inputLabel")}
          </label>
          <input
            id="annee"
            name="annee"
            type="number"
            min={min}
            max={max}
            value={draft ?? String(year)}
            onChange={(event) => setDraft(event.target.value)}
            className="border-line bg-bg text-text w-24 rounded-md border px-2 py-1"
          />
          <button
            type="submit"
            className="bg-accent text-on-accent rounded-md px-3 py-1 text-sm font-semibold"
          >
            {t("go")}
          </button>
        </form>
      </div>
    </section>
  );
}
