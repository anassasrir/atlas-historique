"use client";

import { useLocale, useTranslations } from "next-intl";
import type { Ref, RefObject } from "react";
import { hijriLabel } from "@/lib/calendar";
import { yearFor, type FamousFigure } from "@/lib/famous";
import { lifeText } from "@/lib/life";
import { yearText } from "@/lib/year-label";
import type { FamousRecord } from "@/lib/map-layers";
import type { PageImage } from "./EntityImage";
import { PanelShell } from "./PanelShell";
import { Portrait } from "./Portraits";

export interface FigurePanelProps {
  figure: FamousFigure;
  /** Années aussi en hégire (atlas musulman). */
  hijri?: boolean;
  /** `undefined` : fichier des fiches en cours de chargement. */
  famous?: FamousRecord;
  /** Portrait libre de droits (Commons), avec son crédit. */
  image?: PageImage;
  year: number;
  /** Nom d'une dynastie de l'atlas (slug). */
  nameOf: (slug: string) => string;
  onClose: () => void;
  /** Ouvre la fiche de la dynastie liée. */
  onPolity: (slug: string) => void;
  /** Situe le personnage sur la carte, à l'année donnée. */
  onLocate: (year: number) => void;
  /** Page complète du personnage (étape 4b). */
  fullHref?: string;
  ref?: Ref<HTMLElement>;
  titleRef?: RefObject<HTMLHeadingElement | null>;
  sheet?: boolean;
  topInset?: number;
  bottomInset?: number;
}

/**
 * Fiche d'un personnage célèbre (modèle de la page Lumni) : portrait, domaine, vie
 * en double calendrier, rôle, lieu et dynastie, contemporain mondial, biographie (introduction
 * Wikipédia) et œuvres majeures. Portrait filtré au pipeline (décision 0005 : jamais celui du
 * Prophète ni des Compagnons).
 */
export function FigurePanel({
  figure: f,
  famous,
  image,
  ref,
  titleRef,
  hijri: withCalendar = true,
  ...p
}: FigurePanelProps) {
  const locale = useLocale();
  const t = useTranslations("map.famous");
  const tl = useTranslations("map.layers");
  const ti = useTranslations("entityImage");
  const withHijri = (value: number) => {
    const hijri = withCalendar ? hijriLabel(value) : null;
    return hijri ? tl("yearHijri", { year: value, hijri }) : yearText(value, locale);
  };
  const at = yearFor(f, p.year);

  return (
    <PanelShell
      ref={ref}
      titleRef={titleRef}
      testId="figure-panel"
      data={{ "data-slug": f.id }}
      label={t("label", { name: f.n })}
      title={f.n}
      onClose={p.onClose}
      sheet={p.sheet}
      topInset={p.topInset}
      bottomInset={p.bottomInset}
    >
      {image && (
        <figure data-testid="figure-portrait">
          <Portrait key={image[0]} image={image} name={f.n} className="h-56 w-full" />
          <figcaption className="text-muted mt-1 truncate text-[0.7rem]">
            <a href={image[3]} target="_blank" rel="noopener noreferrer" className="underline">
              {ti("credit", { author: image[1] || ti("unknownAuthor"), license: image[2] })}
            </a>
          </figcaption>
        </figure>
      )}
      <header className="space-y-1">
        <p className="text-accent text-xs font-semibold tracking-wide uppercase">
          {t(`domains.${f.f}`)}
        </p>
        <p data-testid="figure-life" className="text-muted text-xs" dir="ltr">
          {lifeText(f.life, withHijri)}
        </p>
        {f.role && <p className="text-text/90 text-xs">{f.role}</p>}
        {f.p && <p className="text-muted text-xs">{f.p}</p>}
        <div className="flex flex-wrap gap-2 pt-1">
          {f.d && (
            <button
              type="button"
              data-testid="figure-polity"
              onClick={() => p.onPolity(f.d!)}
              className="border-line hover:border-accent text-text rounded border px-2 py-1 text-xs"
            >
              {t("dynasty", { name: p.nameOf(f.d) })}
            </button>
          )}
          <button
            type="button"
            data-testid="figure-locate"
            onClick={() => p.onLocate(at)}
            className="border-line hover:border-accent text-text rounded border px-2 py-1 text-xs"
          >
            {t("locate", { year: at })}
          </button>
          {p.fullHref && (
            <a
              href={`/${locale}${p.fullHref}`}
              data-testid="figure-full-page"
              className="border-accent text-accent hover:bg-accent/10 rounded border px-2 py-1 text-xs font-semibold"
            >
              {t("fullPage")} <span className="rtl:inline-block rtl:rotate-180">→</span>
            </a>
          )}
        </div>
      </header>

      {famous === undefined ? (
        <p className="text-muted text-xs">{t("loading")}</p>
      ) : (
        <>
          {famous.con && (
            <p data-testid="figure-contemporary" className="text-text/90 text-xs">
              <span className="text-muted">{t("contemporary")} </span>
              <bdi>{famous.con[0]}</bdi>{" "}
              <span dir="ltr">
                ({famous.con[1]} – {famous.con[2]})
              </span>
            </p>
          )}
          {famous.bio && (
            <section aria-labelledby="figure-bio-title" data-testid="figure-bio">
              <h3 id="figure-bio-title" className="text-text mb-1 font-semibold">
                {t("bio")}
              </h3>
              {famous.lang && <p className="text-muted mb-1 text-xs italic">{t("bioLang")}</p>}
              <div lang={famous.lang} dir="auto" className="text-text/90 space-y-2 leading-relaxed">
                {famous.bio.map((paragraph, i) => (
                  <p key={i}>{paragraph}</p>
                ))}
              </div>
              {f.w && (
                <a
                  href={f.w}
                  target="_blank"
                  rel="noreferrer"
                  className="text-accent mt-1 inline-block text-xs hover:underline"
                >
                  {t("source")}
                </a>
              )}
            </section>
          )}
          {famous.works && (
            <section aria-labelledby="figure-works-title">
              <h3 id="figure-works-title" className="text-text mb-1 font-semibold">
                {t("works")}
              </h3>
              <ul data-testid="figure-works" className="text-text/90 list-disc space-y-0.5 ps-5">
                {famous.works.map((w) => (
                  <li key={w}>
                    <bdi className="italic">{w}</bdi>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </PanelShell>
  );
}
