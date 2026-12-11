"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import type { GeoJSONSource, Map as MapLibreMap, MapMouseEvent } from "maplibre-gl";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Atlas } from "@/atlases/config";
import {
  HATCH,
  POLITY_PALETTE,
  TERRITORY_LAYERS,
  centuryOf,
  highlightFilter,
  mapStyle,
  neighbourHighlightFilter,
  occupiedFilter,
  subordinateFilter,
  visiblePoints,
  visiblePolities,
  yearFilter,
  type NeighbourProps,
  type PointProps,
  type TerritoryProps,
} from "@/lib/map-style";
import { hatchPattern, hijriRange, rulersAt, type PolityDetail } from "@/lib/polity-details";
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
  // Infobulle épinglée par un clic (ou un appui) : reste ouverte, avec le lien Wikipédia.
  // Gardée avec son année : changer d'année la ferme (la forme peut disparaître).
  const [pin, setPin] = useState<(Hover & { year: number }) | null>(null);
  const pinned = pin?.year === year ? pin : null;
  const yearRef = useRef(year);
  useEffect(() => {
    yearRef.current = year;
  }, [year]);
  // Résumés, liens et souverains de la langue affichée, chargés après la carte (3.3).
  const [details, setDetails] = useState<Record<string, PolityDetail>>({});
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
      const hit = (event: MapMouseEvent): Hover | null => {
        const feature = instance.queryRenderedFeatures(event.point, { layers: HOVER_LAYERS })[0];
        instance.getCanvas().style.cursor = feature ? "pointer" : "";
        if (!feature) return null;
        const { clientWidth: width, clientHeight: height } = instance.getCanvas();
        const at = { x: event.point.x, y: event.point.y, width, height };
        return feature.layer.id === "points"
          ? { kind: "point", props: feature.properties as PointProps, ...at }
          : feature.layer.id === "territories-fill"
            ? { kind: "polity", props: feature.properties as TerritoryProps, ...at }
            : { kind: "neighbour", props: feature.properties as NeighbourProps, ...at };
      };
      instance.on("mousemove", (event) => setHover(hit(event)));
      // Clic ou appui : épingle l'infobulle (lien cliquable) ; hors d'une forme, la ferme.
      instance.on("click", (event) => {
        const target = hit(event);
        setPin(target ? { ...target, year: yearRef.current } : null);
      });
      // Hachures des territoires sous suzeraineté, dessinées à la demande.
      instance.on("styleimagemissing", ({ id }) => {
        if (id === HATCH.vassal) instance.addImage(id, hatchPattern(4));
        if (id === HATCH.nominal) instance.addImage(id, hatchPattern(12));
      });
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

  // Infobulle affichée : l'épinglée, sinon celle du survol.
  const tip = pinned ?? hover;
  // Infobulle de l'autre côté du pointeur près des bords droit et bas.
  const flipX = tip ? tip.x > tip.width - 330 : false;
  const flipY = tip ? tip.y > tip.height - 220 : false;

  const highlighted = legendSlug ?? (tip?.kind === "polity" ? tip.props.slug : null);
  const highlightedNeighbour = tip?.kind === "neighbour" ? tip.props.en : null;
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

  // Détails de l'infobulle (résumé, lien, souverains) : un fichier par langue, après la carte.
  useEffect(() => {
    if (!ready) return;
    let current = true;
    fetch(`${base}/details.${locale}.json`)
      .then((r) => (r.ok ? (r.json() as Promise<Record<string, PolityDetail>>) : {}))
      .then((data) => current && setDetails(data))
      .catch(() => undefined);
    return () => {
      current = false;
    };
    // base ne dépend que de l'atlas.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, locale]);

  // Échap ferme l'infobulle épinglée.
  useEffect(() => {
    const close = (event: KeyboardEvent) => event.key === "Escape" && setPin(null);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);

  // Changement d'année ou de survol : simples filtres, sans réseau.
  useEffect(() => {
    const instance = map.current;
    if (!instance?.isStyleLoaded()) return;
    for (const id of TERRITORY_LAYERS) instance.setFilter(id, yearFilter(year));
    instance.setFilter("territories-highlight", highlightFilter(year, highlighted));
    instance.setFilter("territories-occupied", occupiedFilter(year));
    instance.setFilter("territories-hatch", subordinateFilter(year));
    instance.setFilter(
      "neighbours-highlight",
      neighbourHighlightFilter(year, highlightedNeighbour),
    );
  }, [year, ready, highlighted, highlightedNeighbour]);

  const shown = useMemo(
    () => (territories ? visiblePolities(territories.features, year) : []),
    [territories, year],
  );
  // Clé des hachures dans la légende, si un territoire de l'année est sous suzeraineté.
  const hasSubordinate = useMemo(
    () =>
      territories?.features.some(
        ({ properties: p }) =>
          p.from <= year && year <= p.to && (p.control === "vassal" || p.control === "nominal"),
      ) ?? false,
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
  // Mêmes dates en calendrier hégirien (« 447 – 542 H »), sauf avant l'Hégire.
  const hijriOf = (slug: string) => {
    const p = polities[slug];
    const range = p?.start == null ? null : hijriRange(p.start, p.end);
    if (!range) return null;
    return range.end !== null
      ? t("datesHijri", { start: range.start, end: range.end })
      : t("sinceHijri", { start: range.start });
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

      {tip && (
        <div
          role={pinned ? "dialog" : "tooltip"}
          aria-label={pinned ? t("pinnedLabel") : undefined}
          data-testid="map-tooltip"
          data-pinned={pinned ? "true" : undefined}
          className={`border-line bg-bg/95 absolute z-10 max-w-80 rounded-md border px-3 py-2 text-sm shadow-lg ${
            pinned ? "pointer-events-auto" : "pointer-events-none"
          }`}
          // Position en pixels du canvas (repère gauche-haut, identique en LTR et en RTL).
          style={{
            left: flipX ? tip.x - 14 : tip.x + 14,
            top: flipY ? tip.y - 14 : tip.y + 14,
            transform: `translate(${flipX ? "-100%" : "0"}, ${flipY ? "-100%" : "0"})`,
          }}
        >
          {pinned && (
            <button
              type="button"
              data-testid="map-tooltip-close"
              onClick={() => setPin(null)}
              aria-label={t("close")}
              className="text-muted hover:text-text float-end ms-2 -me-1 leading-none"
            >
              ×
            </button>
          )}
          {tip.kind === "polity" ? (
            <>
              {polities[tip.props.slug]?.emblem && (
                // Vignette Commons déjà à la bonne taille : pas d'optimisation Next.js nécessaire.
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  data-testid="map-emblem"
                  src={polities[tip.props.slug]!.emblem!.src}
                  alt={t("emblemAlt", { name: nameOf(tip.props.slug) })}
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
                  style={{ backgroundColor: POLITY_PALETTE[tip.props.color] }}
                />
                {nameOf(tip.props.slug)}
              </p>
              {datesOf(tip.props.slug) && (
                <p data-testid="map-dates" className="text-muted">
                  <span dir="ltr">{datesOf(tip.props.slug)}</span>
                  {hijriOf(tip.props.slug) && (
                    <>
                      {" · "}
                      <span dir="ltr">{hijriOf(tip.props.slug)}</span>
                    </>
                  )}
                </p>
              )}
              {rulersAt(details[tip.props.slug]?.rulers ?? [], year).map(([name, from, to]) => (
                <p key={`${name}-${from}`} data-testid="map-ruler" className="text-text mt-1">
                  {t("ruler", { name })}{" "}
                  <span className="text-muted" dir="ltr">
                    ({t("dates", { start: from, end: to })})
                  </span>
                </p>
              ))}
              {tip.props.overlord &&
                (tip.props.control === "vassal" || tip.props.control === "nominal") && (
                  <p className="text-muted">
                    {t(tip.props.control, { overlord: nameOf(tip.props.overlord) })}
                  </p>
                )}
              {tip.props.control === "occupe" && <p className="text-muted">{t("occupe")}</p>}
              {tip.props.beyondEnd !== undefined && (
                <p data-testid="map-beyond-end" className="text-muted mt-1 text-xs">
                  {t("beyondEnd", { end: tip.props.beyondEnd, to: tip.props.to })}
                </p>
              )}
              {details[tip.props.slug]?.summary && (
                <p data-testid="map-summary" className="text-text/90 mt-1 text-xs leading-snug">
                  {details[tip.props.slug]!.summary}
                </p>
              )}
              {tip.props.note && (
                <p data-testid="map-note" className="text-muted mt-1 text-xs">
                  {t(`notes.${tip.props.note}`)}
                </p>
              )}
              {polities[tip.props.slug]?.emblem && (
                <p className="text-muted clear-both mt-1 text-[0.65rem] leading-tight">
                  {t("emblemCredit", {
                    author: polities[tip.props.slug]!.emblem!.author || t("unknownAuthor"),
                    license: polities[tip.props.slug]!.emblem!.license,
                  })}
                  {(polities[tip.props.slug]?.start ?? RECONSTRUCTED_BEFORE) <
                    RECONSTRUCTED_BEFORE && ` ${t("emblemReconstructed")}`}
                </p>
              )}
              {details[tip.props.slug]?.summary && (
                <p className="text-muted clear-both mt-1 text-[0.65rem] leading-tight">
                  {details[tip.props.slug]!.lang
                    ? t("summarySourceIn", { lang: t(`langs.${details[tip.props.slug]!.lang}`) })
                    : t("summarySource")}
                </p>
              )}
              {pinned ? (
                details[tip.props.slug]?.url && (
                  <a
                    data-testid="map-wikipedia"
                    href={details[tip.props.slug]!.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-accent mt-1 inline-block text-xs underline"
                  >
                    {t("readWikipedia")}
                  </a>
                )
              ) : (
                <p className="text-muted mt-1 text-[0.65rem]">{t("pinHint")}</p>
              )}
            </>
          ) : tip.kind === "point" ? (
            <>
              <p className="text-text flex items-center gap-2 font-semibold">
                <span
                  aria-hidden="true"
                  className={`inline-block size-3 shrink-0 rounded-full ${
                    tip.props.atlas ? "bg-accent" : "bg-muted"
                  }`}
                />
                {capitalize(tip.props[locale] || tip.props.en)}
              </p>
              <p className="text-muted" dir="ltr">
                {t("dates", { start: tip.props.start, end: tip.props.end })}
              </p>
              <p className="text-muted text-xs">{t("extentUnknown")}</p>
              {!tip.props.atlas && <p className="text-muted text-xs">{t("neighbour")}</p>}
            </>
          ) : (
            <>
              <p className="text-text flex items-center gap-2 font-semibold">
                <span
                  aria-hidden="true"
                  className="bg-muted/40 inline-block size-3 shrink-0 rounded-sm"
                />
                {capitalize(tip.props[locale] || tip.props.en)}
              </p>
              <p className="text-muted" dir="ltr">
                {t("dates", { start: tip.props.start, end: tip.props.end })}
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
              {hasSubordinate && (
                <li
                  data-testid="map-legend-hatch"
                  className="text-muted flex items-center gap-2 px-1"
                >
                  <span
                    aria-hidden="true"
                    className="border-muted inline-block size-3 shrink-0 rounded-sm border"
                    style={{
                      backgroundImage:
                        "repeating-linear-gradient(-45deg, currentColor 0 1px, transparent 1px 4px)",
                    }}
                  />
                  <span>{t("hatchKey")}</span>
                </li>
              )}
            </ul>
            <p className="text-muted mt-2 text-xs">{t("hint")}</p>
          </>
        )}
      </div>
    </section>
  );
}
