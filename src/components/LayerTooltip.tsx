"use client";

import type { PageImage } from "./EntityImage";
import { Portrait } from "./Portraits";
import { useLocale, useTranslations } from "next-intl";
import { hijriLabel } from "@/lib/calendar";
import { isFamous, type FamousFigure } from "@/lib/famous";
import { lifeText } from "@/lib/life";
import { iconUrl, type MapIcon } from "@/lib/map-icons";
import { yearText } from "@/lib/year-label";
import {
  capitalOf,
  type BattleRecord,
  type CityRecord,
  type FigureRecord,
  type MonumentRecord,
  type RouteRecord,
} from "@/lib/map-layers";

/** Repère d'un calque survolé ou épinglé, avec son enregistrement. */
export type LayerTarget =
  | { kind: "battle"; record: BattleRecord }
  | { kind: "city"; record: CityRecord }
  | { kind: "monument"; record: MonumentRecord }
  | { kind: "figure"; record: FigureRecord }
  | { kind: "route"; record: RouteRecord };

const BATTLE_ICON: Record<BattleRecord["k"], MapIcon> = {
  b: "icon-battle",
  s: "icon-siege",
  n: "icon-naval",
};

/**
 * Contenu de l'infobulle d'un calque (3.4) : bataille (type, année en double calendrier,
 * belligérants, lieu), ville (dynasties dont elle est la capitale), monument (catégorie, date),
 * personnage (vie en double calendrier, rôles, lieu, dynastie) ou route (type, années, étapes). Épinglée, elle donne le lien vers l'article Wikipédia.
 */
export function LayerTooltip({
  target,
  year,
  pinned,
  nameOf,
  onOpenFigure,
  image,
  hijri: withCalendar = true,
}: {
  /** Années aussi en hégire (atlas musulman) ; non par défaut ailleurs. */
  hijri?: boolean;
  target: LayerTarget;
  year: number;
  pinned: boolean;
  /** Nom d'une dynastie de l'atlas (slug). */
  nameOf: (slug: string) => string;
  /** Portrait du personnage survolé, s'il existe. */
  image?: PageImage;
  /** Ouvre la fiche d'un personnage célèbre (infobulle épinglée). */
  onOpenFigure?: (figure: FamousFigure) => void;
}) {
  const locale = useLocale();
  const t = useTranslations("map.layers");
  const tf = useTranslations("map.famous");
  const tg = useTranslations("map.goods");
  const withHijri = (value: number) => {
    const hijri = withCalendar ? hijriLabel(value) : null;
    return hijri ? t("yearHijri", { year: value, hijri }) : yearText(value, locale);
  };
  const title = (name: string, icon: MapIcon | "route") => (
    <p className="text-text flex items-center gap-2 font-semibold">
      {icon === "route" ? (
        <span aria-hidden="true" className="bg-accent inline-block h-0.5 w-4 shrink-0 rounded" />
      ) : (
        // Icône SVG du site, en data: : pas d'optimisation Next.js nécessaire.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={iconUrl(icon)} alt="" aria-hidden="true" className="size-5 shrink-0" />
      )}
      <span dir="auto">{name}</span>
    </p>
  );
  const link = (url: string | undefined) =>
    url &&
    (pinned ? (
      <p className="border-line mt-2 border-t pt-1.5 text-end text-xs">
        <a
          data-testid="layer-article"
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-accent hover:text-text underline-offset-2 hover:underline"
        >
          {t("article")}
        </a>
      </p>
    ) : (
      <p className="border-line text-muted mt-2 border-t pt-1.5 text-end text-xs">{t("pinHint")}</p>
    ));

  switch (target.kind) {
    case "battle": {
      const b = target.record;
      return (
        <div data-testid="layer-tooltip" data-kind="battle">
          {title(b.n, BATTLE_ICON[b.k])}
          <p className="text-muted text-xs">
            {t(`kinds.${b.k}`)} · <span dir="ltr">{withHijri(b.y)}</span>
          </p>
          {b.sides && (
            <p className="text-text/90 mt-1 text-xs">
              <span className="font-semibold">{t("sides")}</span> {b.sides}
            </p>
          )}
          {b.place && <p className="text-muted text-xs">{b.place}</p>}
          {link(b.w)}
        </div>
      );
    }
    case "city": {
      const c = target.record;
      const capitals = capitalOf(c, year).map(nameOf);
      return (
        <div data-testid="layer-tooltip" data-kind="city">
          {title(c.n, "icon-city")}
          {capitals.length > 0 && (
            <p className="text-text/90 text-xs">{t("capitalOf", { names: capitals.join(", ") })}</p>
          )}
          {link(c.w)}
        </div>
      );
    }
    case "monument": {
      const m = target.record;
      return (
        <div data-testid="layer-tooltip" data-kind="monument">
          {title(m.n, "icon-monument")}
          <p className="text-muted text-xs">
            {t(`categories.${m.k}`)} ·{" "}
            <span>{t(m.circa ? "builtCirca" : "built", { year: yearText(m.y, locale) })}</span>
          </p>
          {link(m.w)}
        </div>
      );
    }
    case "figure": {
      const f = target.record;
      return (
        <div data-testid="layer-tooltip" data-kind="figure">
          <div className="flex gap-3">
            <Portrait key={f.id} image={image} name={f.n} className="h-24 w-[4.75rem]" />
            <div className="min-w-0">
              {title(f.n, "icon-figure")}
              <p className="text-muted text-xs" dir="ltr">
                {lifeText(f.life, withHijri)}
              </p>
              {f.role && <p className="text-text/90 mt-1 text-xs">{f.role}</p>}
              {f.p && <p className="text-muted text-xs">{f.p}</p>}
              {f.d && (
                <p className="text-text/90 text-xs">{t("figureOf", { name: nameOf(f.d) })}</p>
              )}
              {isFamous(f) && (
                <p className="text-accent text-xs font-semibold">{tf(`domains.${f.f}`)}</p>
              )}
            </div>
          </div>
          {link(f.w)}
          {pinned && isFamous(f) && onOpenFigure && (
            <div className="border-line mt-2 border-t pt-1.5 text-end text-xs">
              <button
                type="button"
                data-testid="figure-see"
                onClick={() => onOpenFigure(f)}
                className="text-accent hover:text-text underline-offset-2 hover:underline"
              >
                {tf("see")}
              </button>
            </div>
          )}
        </div>
      );
    }
    case "route": {
      const r = target.record;
      return (
        <div data-testid="layer-tooltip" data-kind="route">
          {title(r.n, "route")}
          <p className="text-muted text-xs">
            {t(`kind.${r.kind}`)} ·{" "}
            <span dir="ltr">
              {r.from} – {r.to}
            </span>
          </p>
          {r.goods.length > 0 && (
            <p className="text-text/90 mt-1 text-xs" data-testid="route-goods">
              <span className="font-semibold">{t("goods")}</span>{" "}
              {r.goods.map((g) => tg(g)).join(" · ")}
            </p>
          )}
          {r.stops.length > 0 && (
            <p className="text-text/90 mt-1 text-xs">
              <span className="font-semibold">{t("stops")}</span> {r.stops.join(" · ")}
            </p>
          )}
          <p className="text-muted mt-1 text-xs">{t("indicative")}</p>
        </div>
      );
    }
  }
}
