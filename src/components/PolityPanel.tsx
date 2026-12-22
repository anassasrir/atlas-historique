"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState, type Ref, type RefObject } from "react";
import { century, toRoman } from "@/lib/calendar";
import { lifeText } from "@/lib/life";
import { yearText } from "@/lib/year-label";
import type { PolityDetail } from "@/lib/polity-details";
import {
  battlesNear,
  figuresNear,
  lifeDistance,
  yearPosition,
  type PolityPanelData,
} from "@/lib/polity-panel";
import { yearStep } from "@/lib/year-keys";
import { AtlasEmblem, EmblemShape } from "./AtlasEmblem";
import { PanelShell } from "./PanelShell";
import { PortraitStrip, type PortraitItem } from "./Portraits";

type Emblem = { src: string; author: string; license: string };

export interface PolityPanelProps {
  /** Atlas affiché : son emblème orne le bandeau sans illustration. */
  atlas: string;
  slug: string;
  year: number;
  name: string;
  color: string;
  start: number;
  end: number;
  emblem?: Emblem;
  detail?: PolityDetail;
  /** `undefined` : fichier du panneau en cours de chargement. */
  panel?: PolityPanelData;
  onClose: () => void;
  onYear?: (year: number) => void;
  onLocate: (battle: { name: string; year: number; at: [number, number] | null }) => void;
  /** Page complète de la dynastie (étape 4a). */
  fullHref?: string;
  /** Portraits des personnages de l'État, les plus connus d'abord. */
  portraits?: readonly PortraitItem[];
  /** Ouvre un portrait sur la carte ; `false` : suivre le lien vers sa page. */
  onPortrait?: (id: string) => boolean;
  /** Ouvre la fiche d'un personnage célèbre (slug). */
  onFigure?: (slug: string) => void;
  ref?: Ref<HTMLElement>;
  /** Titre de la fiche, focalisable (lien « Voir la fiche complète » de l'infobulle). */
  titleRef?: RefObject<HTMLHeadingElement | null>;
  /** Hauteur du bandeau posé en bas de la carte (frise) : la fiche s'arrête au-dessus. */
  bottomInset?: number;
  /** Haut de la fiche (px), sous les boutons des calques ; à défaut 0,75 rem. */
  topInset?: number;
  /** Téléphone : feuille posée en bas (au-dessus de la frise), à poignée, mi-hauteur ou pleine. */
  sheet?: boolean;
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
/** Livre ouvert : personnage (savant, voyageur…), sans figuration (décision 0005). */
function BookIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 shrink-0" fill="none">
      <path
        d="M12 6.5C10 5 7 4.6 4 5.2v13c3-.6 6-.2 8 1.3 2-1.5 5-1.9 8-1.3v-13c-3-.6-6-.2-8 1.3zM12 6.5v13"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PersonIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 shrink-0" fill="currentColor">
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 20c0-3.9 3.1-6.5 7-6.5s7 2.6 7 6.5z" />
    </svg>
  );
}

/**
 * Bandeau orné quand la dynastie n'a pas d'illustration : semis de l'emblème de l'atlas, teinté
 * de la couleur de la dynastie, avec le drapeau ou les armoiries de celle-ci.
 */
function Ornament({
  atlas,
  color,
  emblem,
  label,
}: {
  atlas: string;
  color: string;
  emblem?: Emblem;
  label: string;
}) {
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
            <g className="text-accent" transform="translate(8 8) scale(0.75)">
              <EmblemShape atlas={atlas} />
            </g>
            <path
              d="M0 0l7 7M40 0l-7 7M0 40l7-7M40 40l-7-7"
              stroke="var(--at-accent)"
              strokeWidth="0.8"
            />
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
          onError={(event) => (event.currentTarget.style.visibility = "hidden")}
          className="relative size-24 rounded bg-white/90 object-contain p-1.5 shadow-lg"
          loading="lazy"
          referrerPolicy="no-referrer"
        />
      ) : (
        <span
          aria-hidden="true"
          className="border-accent/70 bg-bg/70 relative flex size-20 items-center justify-center rounded-full border"
        >
          <AtlasEmblem atlas={atlas} className="text-accent size-12" />
        </span>
      )}
    </div>
  );
}

/** Batailles et figures affichées : la fiche tient sans défilement, comme la maquette 02. */
const ITEMS_MAX = 3;
/** Personnages affichés : assez pour montrer plusieurs domaines (lettres, sport, musique…). */
const PEOPLE_MAX = 5;

/**
 * Fiche d'une dynastie ouverte au clic sur la carte (étape 3.6b), d'après la maquette 02 :
 * illustration encadrée (œuvre ou monument d'époque, sinon bandeau orné), résumé court, frise
 * interactive des souverains, batailles principales et figures liées (le souverain de l'année
 * et ses voisins). Les années sont cliquables : la carte et la frise y vont.
 */
export function PolityPanel({ ref, titleRef, ...p }: PolityPanelProps) {
  const locale = useLocale();
  const t = useTranslations("map.panel");
  const tm = useTranslations("map");
  const tl = useTranslations("timeline");
  const tw = useTranslations("works");
  const rulers = p.detail?.rulers ?? [];
  const clamped = Math.min(Math.max(p.year, p.start), p.end);
  const current = rulers.filter(([, from, to]) => from <= p.year && p.year <= to);
  const position = yearPosition(clamped, p.start, p.end);
  const n = century(p.start);
  const startCentury = tl("century", {
    roman: toRoman(Math.abs(n)),
    first: n === 1 ? "yes" : "no",
    n,
  });
  const reign = current[0];
  // Image disparue de Commons : bandeau orné à la place, la fiche ne casse pas.
  const [broken, setBroken] = useState<string | null>(null);
  const image = p.panel?.image && p.panel.image.src !== broken ? p.panel.image : undefined;
  // Figures : le souverain de l'année (ou le plus proche) entouré de son prédécesseur et successeur.
  const pivot = Math.max(
    0,
    reign ? rulers.indexOf(reign) : rulers.findLastIndex(([, from]) => from <= clamped),
  );
  const first = Math.max(0, Math.min(pivot - 1, rulers.length - ITEMS_MAX));
  const figures = rulers.slice(first, first + ITEMS_MAX);

  return (
    <PanelShell
      ref={ref}
      titleRef={titleRef}
      testId="polity-panel"
      data={{ "data-slug": p.slug }}
      label={t("label", { name: p.name })}
      title={t("title", { name: p.name })}
      onClose={p.onClose}
      sheet={p.sheet}
      topInset={p.topInset}
      bottomInset={p.bottomInset}
      sections={[
        { id: "panel-summary", label: t("summary") },
        ...(p.portraits && p.portraits.length > 0
          ? [{ id: "panel-portraits-title", label: t("portraits") }]
          : []),
        { id: "panel-reigns-title", label: t("reigns") },
        ...(p.panel ? [{ id: "panel-battles-title", label: t("battles") }] : []),
        ...(p.panel?.figures && p.panel.figures.length > 0
          ? [{ id: "panel-people-title", label: t("peopleShort") }]
          : []),
      ]}
    >
      <figure id="panel-summary" className="scroll-mt-3">
        <div className="border-accent/40 bg-bg/60 rounded-md border p-1 shadow-inner">
          {image ? (
            // Vignette Commons déjà à la bonne taille : pas d'optimisation Next.js nécessaire.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              data-testid="panel-image"
              src={image.src}
              onError={() => setBroken(image.src)}
              alt={t("imageAlt", { name: p.name })}
              className={`w-full rounded-sm object-cover ${p.sheet ? "aspect-[16/7]" : "aspect-[16/10]"}`}
              loading="lazy"
              referrerPolicy="no-referrer"
            />
          ) : (
            <Ornament
              atlas={p.atlas}
              color={p.color}
              emblem={p.emblem}
              label={tm("emblemAlt", { name: p.name })}
            />
          )}
        </div>
      </figure>

      {p.detail?.summary && (
        <p data-testid="panel-intro" className="text-text/90 text-[0.8rem] leading-snug">
          {p.detail.summary}
        </p>
      )}
      {p.fullHref && (
        <a
          href={`/${locale}${p.fullHref}`}
          data-testid="panel-full-page"
          className="text-accent self-start text-[0.8rem] font-semibold underline-offset-4 hover:underline"
        >
          {t("fullPage")} <span className="rtl:inline-block rtl:rotate-180">→</span>
        </a>
      )}

      {p.portraits && p.portraits.length > 0 && (
        <section aria-labelledby="panel-portraits-title" className="mt-3">
          <h3 id="panel-portraits-title" className="text-text mb-2 font-semibold">
            {t("portraits")}
          </h3>
          <PortraitStrip items={p.portraits} onOpen={p.onPortrait} />
        </section>
      )}

      <section aria-labelledby="panel-reigns-title">
        <h3 id="panel-reigns-title" className="text-text mb-2 font-semibold">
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
                className="text-text absolute top-0 max-w-[75%] truncate text-xs font-semibold"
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
                // Flèches et Page : la frise s'en charge, sans s'arrêter aux dates de la
                // dynastie. Début / Fin : premier et dernier règne.
                data-year-keys=""
                onKeyDown={(event) => yearStep(event.key, false) !== null && event.preventDefault()}
                aria-label={t("reigns")}
                aria-valuetext={
                  current.length > 0
                    ? t("rulerNow", { year: p.year, name: current.map(([n]) => n).join(", ") })
                    : t("noRuler", { year: p.year })
                }
                min={p.start}
                max={p.end}
                step={1}
                value={clamped}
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
          <h3 id="panel-battles-title" className="text-text mb-1 font-semibold">
            {t("battles")}
          </h3>
          {p.panel.battles.length === 0 ? (
            <p className="text-muted text-xs">{t("noBattles")}</p>
          ) : (
            <ul data-testid="panel-battles">
              {battlesNear(p.panel.battles, clamped, ITEMS_MAX).map(
                ([name, year, lon, lat, detail]) => (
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
                      className="hover:bg-line/40 flex w-full items-start gap-2 rounded px-1 py-1 text-start"
                    >
                      <span className="text-accent mt-0.5">
                        <SwordsIcon />
                      </span>
                      <span className="min-w-0 flex-1 leading-tight">
                        <span className="text-text block truncate text-[0.8rem] font-semibold">
                          {name}
                        </span>
                        {detail && (
                          <span className="text-muted block truncate text-xs">{detail}</span>
                        )}
                      </span>
                      <span className="text-accent shrink-0 text-xs font-semibold" dir="ltr">
                        {year}
                      </span>
                    </button>
                  </li>
                ),
              )}
            </ul>
          )}
        </section>
      )}

      {p.panel?.figures && p.panel.figures.length > 0 && (
        <section aria-labelledby="panel-people-title">
          <h3 id="panel-people-title" className="text-text mb-1 font-semibold">
            {t("people", { count: p.panel.figureCount ?? p.panel.figures.length })}
          </h3>
          <ul data-testid="panel-people">
            {figuresNear(p.panel.figures, clamped, PEOPLE_MAX).map((f) => {
              const [name, born, died, role, lon, lat, famous] = f;
              const alive = lifeDistance(f, p.year) === 0;
              const life = lifeText([born, died], (y) => yearText(y, locale));
              const goTo = born ?? died!;
              return (
                <li key={`${name}-${born}`}>
                  <button
                    type="button"
                    data-testid="panel-person"
                    aria-current={alive ? "true" : undefined}
                    aria-label={`${name} (${life}) · ${t("locate", { year: goTo })}`}
                    data-famous={famous}
                    onClick={() =>
                      famous && p.onFigure
                        ? p.onFigure(famous)
                        : p.onLocate({
                            name,
                            year: goTo,
                            at: lon === null || lat === null ? null : [lon, lat],
                          })
                    }
                    className="hover:bg-line/40 flex w-full items-start gap-2 rounded px-1 py-1 text-start"
                  >
                    <span className={alive ? "text-accent mt-0.5" : "text-muted mt-0.5"}>
                      <BookIcon />
                    </span>
                    <span className="min-w-0 flex-1 leading-tight">
                      <span className="text-text block truncate text-[0.8rem] font-semibold">
                        {name}
                      </span>
                      {role && <span className="text-muted block truncate text-xs">{role}</span>}
                    </span>
                    <span className="text-accent shrink-0 text-xs font-semibold" dir="ltr">
                      {life}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          {p.fullHref && p.panel.figures.length > PEOPLE_MAX && (
            <a
              href={`/${locale}${p.fullHref}#figures`}
              data-testid="panel-people-all"
              className="text-accent text-xs font-semibold underline-offset-4 hover:underline"
            >
              {t("peopleAll")} <span className="rtl:inline-block rtl:rotate-180">→</span>
            </a>
          )}
        </section>
      )}

      {p.fullHref && p.panel?.culture && (
        <section aria-labelledby="panel-culture-title">
          <h3 id="panel-culture-title" className="text-text mb-1 font-semibold">
            {tw("title")}
          </h3>
          <a
            href={`/${locale}${p.fullHref}#culture`}
            data-testid="panel-culture"
            className="text-accent text-xs font-semibold underline-offset-4 hover:underline"
          >
            {tw("panel")} <span className="rtl:inline-block rtl:rotate-180">→</span>
          </a>
        </section>
      )}

      {figures.length > 0 && (
        <section aria-labelledby="panel-figures-title">
          <h3 id="panel-figures-title" className="text-text mb-1 font-semibold">
            {t("figures")}
          </h3>
          <ol>
            {figures.map(([name, from, to]) => {
              const active = from <= p.year && p.year <= to;
              return (
                <li key={`${name}-${from}`}>
                  <button
                    type="button"
                    data-testid="panel-ruler"
                    aria-current={active ? "true" : undefined}
                    aria-label={`${name} (${from} – ${to}) · ${t("goTo", { year: from })}`}
                    onClick={() => p.onYear?.(from)}
                    className="hover:bg-line/40 flex w-full items-start gap-2 rounded px-1 py-1 text-start"
                  >
                    <span className={active ? "text-accent mt-0.5" : "text-muted mt-0.5"}>
                      <PersonIcon />
                    </span>
                    <span className="min-w-0 flex-1 leading-tight">
                      <span
                        className={`block truncate text-[0.8rem] font-semibold ${active ? "text-accent" : "text-text"}`}
                      >
                        {name}
                      </span>
                      <span className="text-muted block truncate text-xs">
                        <span dir="ltr">{`${from} – ${to}`}</span>
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </section>
      )}
    </PanelShell>
  );
}
