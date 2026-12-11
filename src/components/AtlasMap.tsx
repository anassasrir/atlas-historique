"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import type { GeoJSONSource, Map as MapLibreMap, MapLayerMouseEvent } from "maplibre-gl";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Atlas } from "@/atlases/config";
import {
  POLITY_PALETTE,
  TERRITORY_LAYERS,
  highlightFilter,
  mapStyle,
  visiblePolities,
  yearFilter,
  type TerritoryProps,
} from "@/lib/map-style";
import { THEMES } from "@/theme/themes";

type Lang = "fr" | "en" | "ar";
type Territories = { type: "FeatureCollection"; features: { properties: TerritoryProps }[] };
type PolityIndex = Record<
  string,
  { name: Partial<Record<Lang, string>>; start: number | null; end: number | null }
>;
/** Survol : propriétés de la forme, position du pointeur et taille du canvas (en pixels). */
type Hover = { props: TerritoryProps; x: number; y: number; width: number; height: number };

/**
 * Carte d'un atlas (v0.3.0) : fond Natural Earth et territoires de l'année, filtrés dans le
 * navigateur. Les données sont chargées une fois ; changer d'année ne fait aucun appel réseau.
 * Le survol d'un territoire (ou d'une ligne de la légende) nomme la dynastie et la met en évidence.
 */
export function AtlasMap({ atlas, year }: { atlas: Atlas; year: number }) {
  const t = useTranslations("map");
  const locale = useLocale() as Lang;
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<MapLibreMap | null>(null);
  const [territories, setTerritories] = useState<Territories | null>(null);
  const [polities, setPolities] = useState<PolityIndex>({});
  const [ready, setReady] = useState(false);
  const [hover, setHover] = useState<Hover | null>(null);
  const [legendSlug, setLegendSlug] = useState<string | null>(null);
  const base = `/atlas/${atlas.slug}`;

  // Création de la carte, une seule fois.
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const [{ Map, getVersion, setWorkerUrl }, data, index] = await Promise.all([
        import("maplibre-gl"),
        fetch(`${base}/territories.json`).then((r) => r.json() as Promise<Territories>),
        fetch(`${base}/polities.json`).then((r) => r.json() as Promise<PolityIndex>),
      ]);
      if (cancelled || !container.current) return;
      setWorkerUrl(`/vendor/maplibre-gl-worker-${getVersion()}.mjs`);
      setTerritories(data);
      setPolities(index);
      const instance = new Map({
        container: container.current,
        style: mapStyle(THEMES[atlas.theme], "/atlas/land.json", year),
        center: [...atlas.view.center],
        zoom: atlas.view.zoom,
        minZoom: 1.5,
        maxZoom: 9,
        attributionControl: { compact: true },
        dragRotate: false,
        pitchWithRotate: false,
      });
      instance.touchZoomRotate.disableRotation();
      const show = (event: MapLayerMouseEvent) => {
        const props = event.features?.[0]?.properties as TerritoryProps | undefined;
        instance.getCanvas().style.cursor = props ? "pointer" : "";
        const { clientWidth: width, clientHeight: height } = instance.getCanvas();
        setHover(props ? { props, x: event.point.x, y: event.point.y, width, height } : null);
      };
      instance.on("mousemove", "territories-fill", show);
      // Écran tactile : un appui montre la dynastie.
      instance.on("click", "territories-fill", show);
      instance.on("mouseleave", "territories-fill", () => {
        instance.getCanvas().style.cursor = "";
        setHover(null);
      });
      instance.on("load", () => {
        (instance.getSource("territories") as GeoJSONSource).setData(data as never);
        instance.once("idle", () => setReady(true));
      });
      map.current = instance;
    })();
    return () => {
      cancelled = true;
      map.current?.remove();
      map.current = null;
    };
    // La carte est créée une fois ; l'année est appliquée par l'effet suivant.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [atlas.slug]);

  // Infobulle de l'autre côté du pointeur près des bords droit et bas.
  const flipX = hover ? hover.x > hover.width - 300 : false;
  const flipY = hover ? hover.y > hover.height - 120 : false;

  const highlighted = legendSlug ?? hover?.props.slug ?? null;

  // Changement d'année ou de survol : simples filtres, sans réseau.
  useEffect(() => {
    const instance = map.current;
    if (!instance?.isStyleLoaded()) return;
    for (const id of TERRITORY_LAYERS) instance.setFilter(id, yearFilter(year));
    instance.setFilter("territories-highlight", highlightFilter(year, highlighted));
  }, [year, ready, highlighted]);

  const shown = useMemo(
    () => (territories ? visiblePolities(territories.features, year) : []),
    [territories, year],
  );
  const colorOf = (slug: string) =>
    territories?.features.find((f) => f.properties.slug === slug)?.properties.color ?? 0;
  // Libellés Wikidata souvent en minuscule (« califat abbasside ») : majuscule initiale à l'affichage.
  const nameOf = (slug: string) => {
    const name = polities[slug]?.name[locale] ?? polities[slug]?.name.en ?? slug;
    return name.charAt(0).toLocaleUpperCase(locale) + name.slice(1);
  };
  const datesOf = (slug: string) => {
    const p = polities[slug];
    return p?.start != null && p.end != null ? t("dates", { start: p.start, end: p.end }) : null;
  };

  return (
    <section
      aria-label={t("label")}
      data-testid="atlas-map"
      data-ready={ready}
      className="relative min-h-[28rem] flex-1"
    >
      {/* MapLibre impose position: relative à son conteneur : il remplit donc un parent absolu. */}
      <div className="absolute inset-0">
        <div ref={container} className="h-full w-full" />
      </div>

      {hover && (
        <div
          role="tooltip"
          data-testid="map-tooltip"
          className="border-line bg-bg/95 pointer-events-none absolute z-10 max-w-72 rounded-md border px-3 py-2 text-sm shadow-lg"
          // Position en pixels du canvas (repère gauche-haut, identique en LTR et en RTL).
          style={{
            left: flipX ? hover.x - 14 : hover.x + 14,
            top: flipY ? hover.y - 14 : hover.y + 14,
            transform: `translate(${flipX ? "-100%" : "0"}, ${flipY ? "-100%" : "0"})`,
          }}
        >
          <p className="text-text flex items-center gap-2 font-semibold">
            <span
              aria-hidden="true"
              className="inline-block size-3 shrink-0 rounded-sm"
              style={{ backgroundColor: POLITY_PALETTE[hover.props.color] }}
            />
            {nameOf(hover.props.slug)}
          </p>
          {datesOf(hover.props.slug) && (
            <p className="text-muted" dir="ltr">
              {datesOf(hover.props.slug)}
            </p>
          )}
          {hover.props.overlord &&
            (hover.props.control === "vassal" || hover.props.control === "nominal") && (
              <p className="text-muted">
                {t(hover.props.control, { overlord: nameOf(hover.props.overlord) })}
              </p>
            )}
        </div>
      )}

      <div className="border-line bg-bg/85 absolute start-3 top-3 max-h-[60%] max-w-64 overflow-auto rounded-md border p-3 text-sm backdrop-blur">
        <h2 className="text-accent font-heading mb-2">{t("legend", { year })}</h2>
        {shown.length === 0 ? (
          <p className="text-muted">{territories ? t("empty") : t("loading")}</p>
        ) : (
          <>
            <ul data-testid="map-legend" className="space-y-1">
              {shown.map((slug) => (
                <li
                  key={slug}
                  data-slug={slug}
                  onMouseEnter={() => setLegendSlug(slug)}
                  onMouseLeave={() => setLegendSlug(null)}
                  className={`flex cursor-default items-center gap-2 rounded px-1 ${
                    highlighted === slug ? "bg-surface text-text" : ""
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="inline-block size-3 shrink-0 rounded-sm"
                    style={{ backgroundColor: POLITY_PALETTE[colorOf(slug)] }}
                  />
                  <span>{nameOf(slug)}</span>
                </li>
              ))}
            </ul>
            <p className="text-muted mt-2 text-xs">{t("hint")}</p>
          </>
        )}
      </div>
    </section>
  );
}
