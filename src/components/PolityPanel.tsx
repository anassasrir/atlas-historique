"use client";

import { useTranslations } from "next-intl";
import type { Ref } from "react";
import type { PolityDetail } from "@/lib/polity-details";
import { capitalsAt, reignSegments, yearPosition, type PolityPanelData } from "@/lib/polity-panel";

type Emblem = { src: string; author: string; license: string };

export interface PolityPanelProps {
  slug: string;
  year: number;
  name: string;
  /** Nom arabe, affiché sous le nom quand la page n'est pas en arabe. */
  arabicName?: string;
  dates: string | null;
  hijri: string | null;
  color: string;
  start: number;
  end: number;
  emblem?: { image: Emblem; credit: string };
  detail?: PolityDetail;
  /** `undefined` : fichier du panneau en cours de chargement. */
  panel?: PolityPanelData;
  /** Attribution du résumé (langue de Wikipédia). */
  summarySource?: string;
  onClose: () => void;
  onYear?: (year: number) => void;
  onLocate: (battle: { name: string; year: number; at: [number, number] | null }) => void;
  ref?: Ref<HTMLElement>;
}

/**
 * Fiche d'une dynastie ouverte au clic sur la carte (étape 3.6b), d'après la maquette 02 :
 * emblème, dates, introduction Wikipédia, frise des souverains, capitales et batailles. Les
 * années sont cliquables : la carte et la frise y vont.
 */
export function PolityPanel({ ref, ...p }: PolityPanelProps) {
  const t = useTranslations("map.panel");
  const tm = useTranslations("map");
  const rulers = p.detail?.rulers ?? [];
  const segments = reignSegments(rulers, p.start, p.end);
  const current = rulers.filter(([, from, to]) => from <= p.year && p.year <= to);
  const capitals = p.panel?.capitals ?? [];
  const capitalsNow = new Set(capitalsAt(capitals, p.year).map(([name]) => name));
  const inRange = p.start <= p.year && p.year <= p.end;

  return (
    <aside
      ref={ref}
      data-testid="polity-panel"
      data-slug={p.slug}
      aria-label={t("label", { name: p.name })}
      className="border-line bg-bg/95 absolute end-3 top-3 bottom-3 z-20 flex w-80 max-w-[calc(100%-1.5rem)] flex-col rounded-md border text-sm shadow-xl backdrop-blur"
    >
      <header className="border-line flex items-start gap-3 border-b p-4">
        {p.emblem && (
          // Vignette Commons déjà à la bonne taille : pas d'optimisation Next.js nécessaire.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={p.emblem.image.src}
            alt={tm("emblemAlt", { name: p.name })}
            className="size-14 shrink-0 rounded bg-white/90 object-contain p-1"
            loading="lazy"
            referrerPolicy="no-referrer"
          />
        )}
        <div className="min-w-0 flex-1">
          <p className="text-accent text-xs tracking-widest uppercase">{t("kind")}</p>
          <h2 className="font-heading text-text text-lg leading-tight">{p.name}</h2>
          {p.arabicName && (
            // bdi : le nom arabe garde son sens de lecture sans changer l'alignement du titre.
            <p className="text-muted font-body" lang="ar">
              <bdi>{p.arabicName}</bdi>
            </p>
          )}
          {p.dates && (
            <p data-testid="panel-dates" className="text-muted mt-1 text-xs">
              <span dir="ltr">{p.dates}</span>
              {p.hijri && (
                <>
                  {" · "}
                  <span dir="ltr">{p.hijri}</span>
                </>
              )}
            </p>
          )}
        </div>
        <button
          type="button"
          data-testid="panel-close"
          onClick={p.onClose}
          aria-label={t("close")}
          className="text-muted hover:text-text -me-1 text-xl leading-none"
        >
          ×
        </button>
      </header>

      <div className="flex-1 space-y-5 overflow-y-auto p-4">
        {(p.panel?.intro || p.detail?.summary) && (
          <section>
            <p data-testid="panel-intro" className="text-text/90 leading-relaxed">
              {p.panel?.intro ?? p.detail?.summary}
            </p>
            <p className="text-muted mt-1 text-[0.65rem]">
              {p.summarySource}
              {p.detail?.url && (
                <>
                  {" · "}
                  <a
                    data-testid="panel-wikipedia"
                    href={p.detail.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-accent underline"
                  >
                    {tm("readWikipedia")}
                  </a>
                </>
              )}
            </p>
          </section>
        )}

        <section aria-labelledby="panel-rulers">
          <h3 id="panel-rulers" className="text-accent font-heading mb-2">
            {t("rulers")}
          </h3>
          {rulers.length === 0 ? (
            <p className="text-muted text-xs">{t("noRulers")}</p>
          ) : (
            <>
              <p data-testid="panel-ruler-now" className="text-text mb-1 text-xs">
                {current.length > 0
                  ? t("rulerNow", { year: p.year, name: current.map(([n]) => n).join(", ") })
                  : t("noRuler", { year: p.year })}
              </p>
              {/* Frise des règnes, dans le sens de lecture comme la frise principale. */}
              <div
                data-testid="panel-reigns"
                className="bg-line/40 relative h-5 overflow-hidden rounded"
              >
                {segments.map((s) => {
                  const active = s.from <= p.year && p.year <= s.to;
                  return (
                    <button
                      key={`${s.name}-${s.from}`}
                      type="button"
                      title={`${s.name} (${s.from} – ${s.to})`}
                      aria-label={`${s.name} (${s.from} – ${s.to}) · ${t("goTo", { year: s.from })}`}
                      onClick={() => p.onYear?.(s.from)}
                      className="border-bg absolute inset-y-0 border-s hover:brightness-125"
                      style={{
                        insetInlineStart: `${s.start}%`,
                        width: `${s.width}%`,
                        backgroundColor: active ? "var(--at-accent)" : p.color,
                        opacity: active ? 1 : 0.55,
                      }}
                    />
                  );
                })}
                {inRange && (
                  <span
                    aria-hidden="true"
                    className="bg-text pointer-events-none absolute inset-y-0 w-0.5"
                    style={{ insetInlineStart: `${yearPosition(p.year, p.start, p.end)}%` }}
                  />
                )}
              </div>
              {/* Bornes dans le sens de la frise : début à droite en arabe. */}
              <div className="text-muted mt-0.5 flex justify-between text-[0.65rem]">
                <span>{p.start}</span>
                <span>{p.end}</span>
              </div>
              <ol className="mt-2 max-h-44 space-y-0.5 overflow-y-auto pe-1">
                {rulers.map(([name, from, to]) => {
                  const active = from <= p.year && p.year <= to;
                  return (
                    <li key={`${name}-${from}`}>
                      <button
                        type="button"
                        data-testid="panel-ruler"
                        aria-current={active ? "true" : undefined}
                        aria-label={`${name} (${from} – ${to}) · ${t("goTo", { year: from })}`}
                        onClick={() => p.onYear?.(from)}
                        className={`hover:bg-line/40 flex w-full justify-between gap-2 rounded px-1 text-start ${
                          active ? "text-accent font-semibold" : "text-text"
                        }`}
                      >
                        <span className="truncate">{name}</span>
                        <span className="text-muted shrink-0 text-xs" dir="ltr">
                          {from} – {to}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </>
          )}
        </section>

        {!p.panel ? (
          <p className="text-muted text-xs">{t("loading")}</p>
        ) : (
          <>
            {capitals.length > 0 && (
              <section aria-labelledby="panel-capitals">
                <h3 id="panel-capitals" className="text-accent font-heading mb-2">
                  {t("capitals")}
                </h3>
                <ul data-testid="panel-capitals" className="space-y-0.5">
                  {capitals.map(([name, from, to]) => (
                    <li
                      key={name}
                      aria-current={capitalsNow.has(name) && inRange ? "true" : undefined}
                      className={`flex justify-between gap-2 px-1 ${
                        capitalsNow.has(name) && inRange
                          ? "text-text font-semibold"
                          : "text-text/80"
                      }`}
                    >
                      <span>{name}</span>
                      {from !== null && (
                        <span className="text-muted text-xs" dir="ltr">
                          {t("capitalDates", { start: from, end: to ?? "…" })}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section aria-labelledby="panel-battles">
              <h3 id="panel-battles" className="text-accent font-heading mb-2">
                {t("battles")}
              </h3>
              {p.panel.battles.length === 0 ? (
                <p className="text-muted text-xs">{t("noBattles")}</p>
              ) : (
                <ul data-testid="panel-battles" className="space-y-0.5">
                  {p.panel.battles.map(([name, year, lon, lat]) => (
                    <li key={`${name}-${year}`}>
                      <button
                        type="button"
                        data-testid="panel-battle"
                        aria-label={`${name} · ${t("locate", { year })}`}
                        onClick={() =>
                          p.onLocate({
                            name,
                            year,
                            at: lon === null || lat === null ? null : [lon, lat],
                          })
                        }
                        className="hover:bg-line/40 flex w-full items-baseline gap-2 rounded px-1 text-start"
                      >
                        <span aria-hidden="true" className="text-accent">
                          ⚔
                        </span>
                        <span className="text-text flex-1">{name}</span>
                        <span className="text-accent shrink-0 text-xs" dir="ltr">
                          {year}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {p.panel.battleCount > p.panel.battles.length && (
                <p className="text-muted mt-1 text-xs">
                  {t("moreBattles", { count: p.panel.battleCount - p.panel.battles.length })}
                </p>
              )}
            </section>
          </>
        )}
      </div>

      <footer className="border-line text-muted border-t px-4 py-2 text-[0.65rem] leading-tight">
        {t("dataSource")}
        {p.emblem && <> {p.emblem.credit}</>}
      </footer>
    </aside>
  );
}
