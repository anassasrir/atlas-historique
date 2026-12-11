"use client";

import { useTranslations } from "next-intl";
import type { Ref } from "react";
import { century, toRoman } from "@/lib/calendar";
import type { PolityDetail } from "@/lib/polity-details";
import { capitalsAt, yearPosition, type PolityPanelData } from "@/lib/polity-panel";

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

/** Épées croisées (batailles), au trait, couleur du texte courant. */
function SwordsIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 shrink-0" fill="none">
      <path
        d="M4 4l9 9M4 4v3m0-3h3M20 4l-9 9M20 4v3m0-3h-3M8.5 15.5l-3 3m0 0l-1.5-1.5m1.5 1.5l1.5 1.5M15.5 15.5l3 3m0 0l1.5-1.5m-1.5 1.5L17 20"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Silhouette neutre (figures), sans visage : aucun portrait imaginé. */
function PersonIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 shrink-0" fill="currentColor">
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 20c0-3.9 3.1-6.5 7-6.5s7 2.6 7 6.5z" />
    </svg>
  );
}

/**
 * Bandeau orné quand la dynastie n'a pas d'illustration : étoiles à huit branches (motif
 * géométrique islamique, dessiné ici), teinté de la couleur de la dynastie, avec son emblème.
 */
function Ornament({ color, emblem, label }: { color: string; emblem?: Emblem; label: string }) {
  const id = "panel-ornament";
  return (
    <div
      data-testid="panel-ornament"
      className="relative flex aspect-[16/9] items-center justify-center overflow-hidden rounded-sm"
      style={{
        background: `radial-gradient(circle at 50% 45%, color-mix(in srgb, ${color} 45%, var(--at-surface)) 0%, var(--at-bg) 75%)`,
      }}
    >
      <svg aria-hidden="true" className="absolute inset-0 size-full opacity-35">
        <defs>
          <pattern id={id} width="40" height="40" patternUnits="userSpaceOnUse">
            <g fill="none" stroke="var(--at-accent)" strokeWidth="0.8">
              <rect x="10" y="10" width="20" height="20" />
              <rect x="10" y="10" width="20" height="20" transform="rotate(45 20 20)" />
              <circle cx="20" cy="20" r="4" />
              <path d="M0 0l10 10M40 0L30 10M0 40l10-10M40 40L30 30" />
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${id})`} />
      </svg>
      {emblem ? (
        // Vignette Commons déjà à la bonne taille : pas d'optimisation Next.js nécessaire.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={emblem.src}
          alt={label}
          className="relative size-24 rounded bg-white/90 object-contain p-1.5 shadow-lg"
          loading="lazy"
          referrerPolicy="no-referrer"
        />
      ) : (
        <span
          aria-hidden="true"
          className="border-accent/70 bg-bg/70 relative flex size-20 rotate-45 items-center justify-center border"
        >
          <span className="border-accent/70 size-12 -rotate-45 border" />
        </span>
      )}
    </div>
  );
}

/**
 * Fiche d'une dynastie ouverte au clic sur la carte (étape 3.6b), d'après la maquette 02 :
 * illustration encadrée (œuvre ou monument d'époque, sinon bandeau orné), introduction, frise
 * interactive des souverains, batailles principales et figures liées. Les années sont
 * cliquables : la carte et la frise y vont.
 */
export function PolityPanel({ ref, ...p }: PolityPanelProps) {
  const t = useTranslations("map.panel");
  const tm = useTranslations("map");
  const tl = useTranslations("timeline");
  const rulers = p.detail?.rulers ?? [];
  const current = rulers.filter(([, from, to]) => from <= p.year && p.year <= to);
  const capitals = p.panel?.capitals ?? [];
  const inRange = p.start <= p.year && p.year <= p.end;
  const capitalsNow = inRange ? capitalsAt(capitals, p.year).map(([name]) => name) : [];
  const position = yearPosition(Math.min(Math.max(p.year, p.start), p.end), p.start, p.end);
  const n = century(p.start);
  const startCentury = tl("century", {
    roman: toRoman(Math.abs(n)),
    first: n === 1 ? "yes" : "no",
    n,
  });
  const reign = current[0];
  const image = p.panel?.image;

  return (
    <aside
      ref={ref}
      data-testid="polity-panel"
      data-slug={p.slug}
      aria-label={t("label", { name: p.name })}
      className="border-line bg-surface/95 absolute end-3 top-3 bottom-3 z-20 flex w-[22rem] max-w-[calc(100%-1.5rem)] flex-col rounded-lg border text-sm shadow-2xl backdrop-blur"
    >
      <header className="border-line flex items-center gap-2 border-b px-4 py-3">
        <h2 className="text-text min-w-0 flex-1 truncate font-semibold">
          {t("title", { name: p.name })}
        </h2>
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
        <figure>
          <div className="border-accent/40 bg-bg/60 rounded-md border p-1 shadow-inner">
            {image ? (
              // Vignette Commons déjà à la bonne taille : pas d'optimisation Next.js nécessaire.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                data-testid="panel-image"
                src={image.src}
                alt={t("imageAlt", { name: p.name })}
                className="aspect-[16/10] w-full rounded-sm object-cover"
                loading="lazy"
                referrerPolicy="no-referrer"
              />
            ) : (
              <Ornament
                color={p.color}
                emblem={p.emblem?.image}
                label={tm("emblemAlt", { name: p.name })}
              />
            )}
          </div>
          {image && (
            <figcaption className="text-muted mt-1 text-[0.65rem] leading-tight">
              <a href={image.page} target="_blank" rel="noopener noreferrer" className="underline">
                {t("imageCredit", {
                  author: image.author || tm("unknownAuthor"),
                  license: image.license,
                })}
              </a>
            </figcaption>
          )}
        </figure>

        <div>
          <div className="flex items-start gap-3">
            {image && p.emblem && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={p.emblem.image.src}
                alt={tm("emblemAlt", { name: p.name })}
                className="size-11 shrink-0 rounded bg-white/90 object-contain p-0.5"
                loading="lazy"
                referrerPolicy="no-referrer"
              />
            )}
            <div className="min-w-0">
              <p className="font-heading text-accent text-lg leading-tight">{p.name}</p>
              {p.arabicName && (
                <p className="text-text/80 text-base" lang="ar">
                  <bdi>{p.arabicName}</bdi>
                </p>
              )}
              {p.dates && (
                <p data-testid="panel-dates" className="text-muted text-xs">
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
          </div>
          {capitals.length > 0 && (
            <p data-testid="panel-capitals" className="text-muted mt-2 text-xs">
              <span className="text-text/90">{t("capitals")} : </span>
              {capitals.map(([name, from, to], i) => (
                <span key={name}>
                  {i > 0 && " / "}
                  <span
                    aria-current={capitalsNow.includes(name) ? "true" : undefined}
                    className={capitalsNow.includes(name) ? "text-text font-semibold" : undefined}
                  >
                    {name}
                  </span>
                  {from !== null && (
                    <>
                      {" "}
                      <bdi>({t("capitalDates", { start: from, end: to ?? "…" })})</bdi>
                    </>
                  )}
                </span>
              ))}
            </p>
          )}
        </div>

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

        <section aria-labelledby="panel-reigns-title">
          <h3 id="panel-reigns-title" className="text-accent mb-3 font-semibold">
            {t("reigns")}
          </h3>
          {rulers.length === 0 ? (
            <p className="text-muted text-xs">{t("noRulers")}</p>
          ) : (
            <>
              {/* Frise des règnes : repère par avènement, curseur doré sur l'année choisie. */}
              <div data-testid="panel-reigns" className="relative h-10">
                <p
                  data-testid="panel-ruler-now"
                  className="text-text absolute top-0 max-w-[70%] truncate text-xs font-semibold"
                  style={{
                    insetInlineStart: `${position}%`,
                    transform: `translateX(${position > 70 ? "-100%" : position > 30 ? "-50%" : "0"})`,
                  }}
                >
                  {current.length > 0
                    ? current.map(([name]) => name).join(", ")
                    : t("noRuler", { year: p.year })}
                </p>
                <div className="bg-line absolute inset-x-0 bottom-2 h-0.5 rounded" />
                <div
                  className="bg-accent absolute bottom-2 h-0.5 rounded"
                  style={{ insetInlineStart: 0, width: `${position}%` }}
                />
                {rulers.map(([name, from]) => (
                  <span
                    key={`${name}-${from}`}
                    aria-hidden="true"
                    className="bg-muted/70 absolute bottom-1.5 h-1.5 w-px"
                    style={{ insetInlineStart: `${yearPosition(from, p.start, p.end)}%` }}
                  />
                ))}
                <span
                  aria-hidden="true"
                  className="bg-accent ring-surface absolute bottom-[0.3rem] size-3.5 -translate-x-1/2 rounded-full ring-2 rtl:translate-x-1/2"
                  style={{ insetInlineStart: `${position}%` }}
                />
                <input
                  type="range"
                  data-testid="panel-reign-slider"
                  aria-label={t("reigns")}
                  aria-valuetext={
                    current.length > 0
                      ? t("rulerNow", { year: p.year, name: current.map(([n]) => n).join(", ") })
                      : t("noRuler", { year: p.year })
                  }
                  min={p.start}
                  max={p.end}
                  step={1}
                  value={Math.min(Math.max(p.year, p.start), p.end)}
                  onChange={(event) => p.onYear?.(Number(event.target.value))}
                  className="absolute inset-x-0 bottom-0 h-5 w-full cursor-pointer opacity-0"
                />
              </div>
              <div className="text-muted mt-1 flex justify-between text-[0.7rem]">
                <span>{startCentury}</span>
                {reign && (
                  <span dir="ltr">
                    ({reign[1]} – {reign[2]})
                  </span>
                )}
              </div>
            </>
          )}
        </section>

        {!p.panel ? (
          <p className="text-muted text-xs">{t("loading")}</p>
        ) : (
          <section aria-labelledby="panel-battles-title">
            <h3 id="panel-battles-title" className="text-accent mb-2 font-semibold">
              {t("battles")}
            </h3>
            {p.panel.battles.length === 0 ? (
              <p className="text-muted text-xs">{t("noBattles")}</p>
            ) : (
              <ul data-testid="panel-battles" className="divide-line/60 divide-y">
                {p.panel.battles.map(([name, year, lon, lat, detail]) => (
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
                      className="hover:bg-line/40 flex w-full items-start gap-2 rounded px-1 py-1.5 text-start"
                    >
                      <span className="text-accent mt-0.5">
                        <SwordsIcon />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="text-text block font-semibold">{name}</span>
                        {detail && (
                          <span className="text-muted block truncate text-xs">{detail}</span>
                        )}
                      </span>
                      <span className="text-accent shrink-0 font-semibold" dir="ltr">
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
        )}

        {rulers.length > 0 && (
          <section aria-labelledby="panel-figures-title">
            <h3 id="panel-figures-title" className="text-accent mb-2 font-semibold">
              {t("figures")}
            </h3>
            <ol className="divide-line/60 divide-y">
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
                      className="hover:bg-line/40 flex w-full items-start gap-2 rounded px-1 py-1.5 text-start"
                    >
                      <span className={active ? "text-accent mt-0.5" : "text-muted mt-0.5"}>
                        <PersonIcon />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span
                          className={`block truncate font-semibold ${active ? "text-accent" : "text-text"}`}
                        >
                          {name}
                        </span>
                        <span className="text-muted block text-xs">
                          {t("ruler")} · <span dir="ltr">{`${from} – ${to}`}</span>
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </section>
        )}
      </div>

      <footer className="border-line text-muted border-t px-4 py-2 text-[0.65rem] leading-tight">
        {t("dataSource")}
        {p.emblem && <> {p.emblem.credit}</>}
      </footer>
    </aside>
  );
}
