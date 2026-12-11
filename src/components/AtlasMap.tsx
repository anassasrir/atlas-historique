"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import type { GeoJSONSource, Map as MapLibreMap, MapMouseEvent } from "maplibre-gl";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Atlas } from "@/atlases/config";
import {
  POLITY_PALETTE,
  TERRITORY_LAYERS,
  centuryOf,
  highlightFilter,
  mapStyle,
  neighbourHighlightFilter,
  occupiedFilter,
  visiblePoints,
  visiblePolities,
  yearFilter,
  type NeighbourProps,
  type PointProps,
  type TerritoryProps,
} from "@/lib/map-style";
import { THEMES } from "@/theme/themes";

type Lang = "fr" | "en" | "ar";
type Territories = { type: "FeatureCollection"; features: { properties: TerritoryProps }[] };
/** Emblème Commons (armoiries, à défaut drapeau) : vignette, auteur et licence. */
type Emblem = { src: string; author: string; license: string };
type PolityIndex = Record<
  string,
  { name: Partial<Record<Lang, string>>; start: number | null; end: number | null; emblem?: Emblem }
>;
/** Avant cette année, les drapeaux et armoiries de Commons sont souvent des reconstitutions. */
const RECONSTRUCTED_BEFORE = 1800;
/**
 * Survol : forme survolée (dynastie de l'atlas ou voisin en gris), position du pointeur et taille
 * du canvas (en pixels).
 */
type Hover = (
  | { kind: "polity"; props: TerritoryProps }
  | { kind: "neighbour"; props: NeighbourProps }
  | { kind: "point"; props: PointProps }
) & { x: number; y: number; width: number; height: number };
type Collection = { type: "FeatureCollection"; features: unknown[] };
type Points = { type: "FeatureCollection"; features: { properties: PointProps }[] };
const EMPTY: Collection = { type: "FeatureCollection", features: [] };
const HOVER_LAYERS = ["points", "territories-fill", "neighbours-fill"];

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
  const [points, setPoints] = useState<Points | null>(null);
  const [ready, setReady] = useState(false);
  const [hover, setHover] = useState<Hover | null>(null);
  const [legendSlug, setLegendSlug] = useState<string | null>(null);
  const base = `/atlas/${atlas.slug}`;
  // Voisins chargés, par siècle : un fichier statique par siècle, gardé une fois lu.
  const neighbourChunks = useRef(new Map<number, Promise<Collection>>());
  const loadNeighbours = (century: number) => {
    const chunks = neighbourChunks.current;
    if (!chunks.has(century))
      chunks.set(
        century,
        fetch(`${base}/neighbours/${century}.json`)
          .then((r) => (r.ok ? (r.json() as Promise<Collection>) : EMPTY))
          .catch(() => EMPTY),
      );
    return chunks.get(century)!;
  };

  // Création de la carte, une seule fois.
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const [{ Map, getVersion, setWorkerUrl }, data, index, marks] = await Promise.all([
        import("maplibre-gl"),
        fetch(`${base}/territories.json`).then((r) => r.json() as Promise<Territories>),
        fetch(`${base}/polities.json`).then((r) => r.json() as Promise<PolityIndex>),
        // Repères nommés : facultatifs (un atlas peut ne pas en avoir).
        fetch(`${base}/points.json`)
          .then((r) => (r.ok ? (r.json() as Promise<Points>) : (EMPTY as Points)))
          .catch(() => EMPTY as Points),
      ]);
      if (cancelled || !container.current) return;
      setWorkerUrl(`/vendor/maplibre-gl-worker-${getVersion()}.mjs`);
      setTerritories(data);
      setPolities(index);
      setPoints(marks);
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
      // Survol : repère nommé, puis dynastie de l'atlas, puis voisin en gris.
      const show = (event: MapMouseEvent) => {
        const feature = instance.queryRenderedFeatures(event.point, { layers: HOVER_LAYERS })[0];
        instance.getCanvas().style.cursor = feature ? "pointer" : "";
        if (!feature) return setHover(null);
        const { clientWidth: width, clientHeight: height } = instance.getCanvas();
        const at = { x: event.point.x, y: event.point.y, width, height };
        setHover(
          feature.layer.id === "points"
            ? { kind: "point", props: feature.properties as PointProps, ...at }
            : feature.layer.id === "territories-fill"
              ? { kind: "polity", props: feature.properties as TerritoryProps, ...at }
              : { kind: "neighbour", props: feature.properties as NeighbourProps, ...at },
        );
      };
      instance.on("mousemove", show);
      // Écran tactile : un appui montre la dynastie.
      instance.on("click", show);
      instance.getCanvas().addEventListener("mouseleave", () => setHover(null));
      instance.on("load", () => {
        (instance.getSource("territories") as GeoJSONSource).setData(data as never);
        (instance.getSource("points") as GeoJSONSource).setData(marks as never);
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

  const highlighted = legendSlug ?? (hover?.kind === "polity" ? hover.props.slug : null);
  const highlightedNeighbour = hover?.kind === "neighbour" ? hover.props.en : null;
  const century = centuryOf(year);

  // Voisins du siècle courant (et préchargement du suivant pour la lecture automatique).
  useEffect(() => {
    if (!ready) return;
    let current = true;
    void loadNeighbours(century).then((data) => {
      if (current)
        (map.current?.getSource("neighbours") as GeoJSONSource | undefined)?.setData(data as never);
    });
    void loadNeighbours(century + 100);
    return () => {
      current = false;
    };
    // loadNeighbours ne dépend que de l'atlas.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [century, ready]);

  // Changement d'année ou de survol : simples filtres, sans réseau.
  useEffect(() => {
    const instance = map.current;
    if (!instance?.isStyleLoaded()) return;
    for (const id of TERRITORY_LAYERS) instance.setFilter(id, yearFilter(year));
    instance.setFilter("territories-highlight", highlightFilter(year, highlighted));
    instance.setFilter("territories-occupied", occupiedFilter(year));
    instance.setFilter(
      "neighbours-highlight",
      neighbourHighlightFilter(year, highlightedNeighbour),
    );
  }, [year, ready, highlighted, highlightedNeighbour]);

  const shown = useMemo(
    () => (territories ? visiblePolities(territories.features, year) : []),
    [territories, year],
  );
  const shownPoints = useMemo(
    () => (points ? visiblePoints(points.features, year) : []),
    [points, year],
  );
  const colorOf = (slug: string) =>
    territories?.features.find((f) => f.properties.slug === slug)?.properties.color ?? 0;
  // Libellés Wikidata souvent en minuscule (« califat abbasside ») : majuscule initiale à l'affichage.
  const capitalize = (name: string) => name.charAt(0).toLocaleUpperCase(locale) + name.slice(1);
  const nameOf = (slug: string) =>
    capitalize(polities[slug]?.name[locale] ?? polities[slug]?.name.en ?? slug);
  // États encore en place : pas de date de fin sur Wikidata (« depuis 1962 »).
  const datesOf = (slug: string) => {
    const p = polities[slug];
    if (p?.start == null) return null;
    return p.end != null
      ? t("dates", { start: p.start, end: p.end })
      : t("since", { start: p.start });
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
          {hover.kind === "polity" ? (
            <>
              {polities[hover.props.slug]?.emblem && (
                // Vignette Commons déjà à la bonne taille : pas d'optimisation Next.js nécessaire.
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  data-testid="map-emblem"
                  src={polities[hover.props.slug]!.emblem!.src}
                  alt={t("emblemAlt", { name: nameOf(hover.props.slug) })}
                  // Pastille claire : les emblèmes au trait noir ou sur fond transparent restent lisibles.
                  className="float-end ms-3 mb-1 size-10 rounded bg-white/90 object-contain p-0.5"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                />
              )}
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
              {hover.props.control === "occupe" && <p className="text-muted">{t("occupe")}</p>}
              {hover.props.beyondEnd !== undefined && (
                <p data-testid="map-beyond-end" className="text-muted mt-1 text-xs">
                  {t("beyondEnd", { end: hover.props.beyondEnd, to: hover.props.to })}
                </p>
              )}
              {hover.props.note && (
                <p data-testid="map-note" className="text-muted mt-1 text-xs">
                  {t(`notes.${hover.props.note}`)}
                </p>
              )}
              {polities[hover.props.slug]?.emblem && (
                <p className="text-muted clear-both mt-1 text-[0.65rem] leading-tight">
                  {t("emblemCredit", {
                    author: polities[hover.props.slug]!.emblem!.author || t("unknownAuthor"),
                    license: polities[hover.props.slug]!.emblem!.license,
                  })}
                  {(polities[hover.props.slug]?.start ?? RECONSTRUCTED_BEFORE) <
                    RECONSTRUCTED_BEFORE && ` ${t("emblemReconstructed")}`}
                </p>
              )}
            </>
          ) : hover.kind === "point" ? (
            <>
              <p className="text-text flex items-center gap-2 font-semibold">
                <span
                  aria-hidden="true"
                  className={`inline-block size-3 shrink-0 rounded-full ${
                    hover.props.atlas ? "bg-accent" : "bg-muted"
                  }`}
                />
                {capitalize(hover.props[locale] || hover.props.en)}
              </p>
              <p className="text-muted" dir="ltr">
                {t("dates", { start: hover.props.start, end: hover.props.end })}
              </p>
              <p className="text-muted text-xs">{t("extentUnknown")}</p>
              {!hover.props.atlas && <p className="text-muted text-xs">{t("neighbour")}</p>}
            </>
          ) : (
            <>
              <p className="text-text flex items-center gap-2 font-semibold">
                <span
                  aria-hidden="true"
                  className="bg-muted/40 inline-block size-3 shrink-0 rounded-sm"
                />
                {capitalize(hover.props[locale] || hover.props.en)}
              </p>
              <p className="text-muted" dir="ltr">
                {t("dates", { start: hover.props.start, end: hover.props.end })}
              </p>
              <p className="text-muted text-xs">{t("neighbour")}</p>
            </>
          )}
        </div>
      )}

      <div className="border-line bg-bg/85 absolute start-3 top-3 max-h-[60%] max-w-64 overflow-auto rounded-md border p-3 text-sm backdrop-blur">
        <h2 className="text-accent font-heading mb-2">{t("legend", { year })}</h2>
        {shown.length === 0 && shownPoints.length === 0 ? (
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
              {shownPoints.map((p) => (
                <li
                  key={p.slug}
                  data-slug={p.slug}
                  className={`flex items-center gap-2 px-1 ${p.atlas ? "" : "text-muted"}`}
                >
                  <span
                    aria-hidden="true"
                    className={`inline-block size-3 shrink-0 rounded-full ${
                      p.atlas ? "bg-accent" : "bg-muted"
                    }`}
                  />
                  <span>{capitalize(p[locale] || p.en)}</span>
                </li>
              ))}
              <li className="text-muted flex items-center gap-2 px-1">
                <span
                  aria-hidden="true"
                  className="bg-muted/40 inline-block size-3 shrink-0 rounded-sm"
                />
                <span>{t("others")}</span>
              </li>
            </ul>
            <p className="text-muted mt-2 text-xs">{t("hint")}</p>
          </>
        )}
      </div>
    </section>
  );
}
