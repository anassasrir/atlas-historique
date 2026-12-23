"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import type { GeoJSONSource, Map as MapLibreMap, MapMouseEvent } from "maplibre-gl";
import { useLocale, useTranslations } from "next-intl";
import { MapToolbar } from "./MapToolbar";
import { OPEN_SEARCH } from "./SearchBox";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import type { Atlas } from "@/atlases/config";
import { COMPACT_QUERY, useMediaQuery } from "@/lib/use-media-query";
import { useStoredFlag } from "@/lib/use-stored-flag";
import { DragHandle, ResetPlace } from "./DragHandle";
import { PANEL_MOVED, useDraggable } from "./use-draggable";
import { isFamous, yearFor, type FamousFigure } from "@/lib/famous";
import { portraitsOf } from "@/lib/portraits";
import { constrainView, inExtent, isRegional, minZoomFor } from "@/lib/map-extent";
import type { FamousData } from "@/lib/map-layers";
import { FamousList } from "./FamousList";
import type { PageImage } from "./EntityImage";
import { FigurePanel } from "./FigurePanel";
import {
  BORDER_LAYERS,
  HATCH,
  LAYER_HOVER,
  LAYER_IDS,
  LAYER_SOURCES,
  POLITY_PALETTE,
  TERRITORY_LAYERS,
  pointsFilter,
  zoneLineOpacity,
  hiddenSeats,
  withSeats,
  zoneAnchors,
  type ZoneGeometry,
  centuryOf,
  colorPoints,
  highlightFilter,
  layerFilters,
  mapStyle,
  neighbourHighlightFilter,
  occupiedFilter,
  subordinateFilter,
  visiblePoints,
  landColor,
  visiblePolities,
  yearFilter,
  type NeighbourProps,
  type PointProps,
  type TerritoryProps,
} from "@/lib/map-style";
import {
  FAMOUS_LABEL_ZOOM,
  placeLabels,
  projectPoint,
  pxPerDegree,
  type Box,
  type Camera,
  type LabelCandidate,
} from "@/lib/map-labels";
import { hatchPattern, hijriRange, rulersAt, type PolityDetail } from "@/lib/polity-details";
import type { PolityPanelData } from "@/lib/polity-panel";
import { PolityPanel } from "@/components/PolityPanel";
import { LayerTooltip, type LayerTarget } from "@/components/LayerTooltip";
import { isolateLtr, shortKey, yearLabel, yearText } from "@/lib/year-label";
import { decodeTopology, type Topology } from "@/lib/topology";
import { ICON_PIXEL_RATIO, MAP_ICONS, iconUrl, type MapIcon } from "@/lib/map-icons";
import {
  LAYERS,
  LAST_MAP_YEAR,
  mapYear,
  VIEW_ZOOM,
  layersGeoJson,
  layersParam,
  viewParams,
  type LayerKey,
  type LayersData,
  type View,
} from "@/lib/map-layers";
import { SEAS } from "@/atlases/seas";
import { THEMES } from "@/theme/themes";

type Lang = "fr" | "en" | "ar";
type Territories = { type: "FeatureCollection"; features: { properties: TerritoryProps }[] };
/** Emblème Commons (armoiries, à défaut drapeau) : vignette, auteur et licence. */
type Emblem = { src: string; author: string; license: string };
type PolityIndex = Record<
  string,
  { name: Partial<Record<Lang, string>>; start: number | null; end: number | null; emblem?: Emblem }
>;
/**
 * Survol : forme survolée (dynastie de l'atlas ou voisin en gris), position du pointeur et taille
 * du canvas (en pixels).
 */
type Hover = (
  | { kind: "polity"; props: TerritoryProps }
  | { kind: "neighbour"; props: NeighbourProps }
  | { kind: "point"; props: PointProps }
  | { kind: "contested"; props: { key: string; from: number; to: number } }
  | { kind: "layer"; layer: (typeof LAYER_HOVER)[number]; id: string }
) & { x: number; y: number; width: number; height: number };
type Collection = { type: "FeatureCollection"; features: unknown[] };
type Neighbours = { type: "FeatureCollection"; features: { properties: NeighbourProps }[] };
/** Zones reconstituées : propriétés des repères, plus la couleur de la dynastie. */
type Zones = {
  type: "FeatureCollection";
  features: { properties: PointProps; geometry?: ZoneGeometry }[];
};
type Points = {
  type: "FeatureCollection";
  features: { properties: PointProps; geometry: { coordinates: [number, number] } }[];
};
const EMPTY: Collection = { type: "FeatureCollection", features: [] };
const HOVER_LAYERS = [
  "points",
  "contested-hatch",
  "territories-fill",
  "zones-fill",
  "neighbours-fill",
];
/** Marge autour du pointeur pour attraper une icône ou une route (px). */
const HIT_MARGIN = 6;

/** Image d'une icône SVG, décodée avant d'être donnée à MapLibre. */
const loadIcon = (icon: MapIcon) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = iconUrl(icon);
  });

/** Met à jour des paramètres de l'adresse sans navigation (état `null`, voir AtlasExplorer). */
const replaceParams = (params: Record<string, string | null>) => {
  const url = new URL(window.location.href);
  for (const [key, value] of Object.entries(params))
    if (value === null) url.searchParams.delete(key);
    else url.searchParams.set(key, value);
  // Virgules gardées lisibles (`c=35.5,33`, `calques=villes,batailles`).
  url.search = url.search.replaceAll("%2C", ",");
  if (url.href !== window.location.href) window.history.replaceState(null, "", url);
};

/**
 * Carte d'un atlas (v0.3.0) : fond Natural Earth et territoires de l'année, filtrés dans le
 * navigateur. Les données sont chargées une fois ; changer d'année ne fait aucun appel réseau.
 * Le survol d'un territoire (ou d'une ligne de la légende) nomme la dynastie et la met en évidence.
 */
/**
 * Parmi les entités sous le pointeur, le territoire de l'atlas au plus petit rayon inscrit
 * (`lr`) : une forme incluse dans une autre (Rif dans la zone espagnole) reste atteignable.
 */
function smallestTerritory<
  F extends { layer: { id: string }; properties: Record<string, unknown> },
>(features: readonly F[]): F | undefined {
  const size = (f: F) => (typeof f.properties.lr === "number" ? f.properties.lr : Infinity);
  return features
    .filter((f) => f.layer.id === "territories-fill")
    .reduce<F | undefined>((best, f) => (!best || size(f) < size(best) ? f : best), undefined);
}

/** Clé du repli de la légende (bureau), gardé dans le navigateur. */
const LEGEND_FOLDED = "atlas.legendFolded";
/** Clé de la position de la légende déplacée (bureau), gardée dans le navigateur. */
const LEGEND_OFFSET = "atlas.legendOffset";
const TOOLBAR_OFFSET = "atlas.toolbarOffset";
const TIMELINE_OFFSET = "atlas.timelineOffset";

export function AtlasMap({
  atlas,
  year,
  onYear,
  overlay,
  initialLayers = [],
  initialView = null,
}: {
  atlas: Atlas;
  year: number;
  /** Changer d'année depuis la carte (souverain ou bataille cliqués dans le panneau). */
  onYear?: (year: number) => void;
  /** Bandeau posé en bas de la carte (la frise, comme la maquette 02). */
  overlay?: ReactNode;
  /** Calques actifs au chargement (`?calques=`), aucun par défaut. */
  initialLayers?: readonly LayerKey[];
  /** Cadrage au chargement (`?z=&c=`), à défaut celui de l'atlas. */
  initialView?: View | null;
}) {
  const t = useTranslations("map");
  const tTimeline = useTranslations("timeline");
  const locale = useLocale() as Lang;
  // Pastille de l'année (frise repliée sur téléphone), en forme courte : « 1099 · 492-493 H ».
  const yearShort = yearLabel(year, atlas.calendars);
  const shortYear = tTimeline(
    shortKey(yearShort.key),
    locale === "ar"
      ? Object.fromEntries(Object.entries(yearShort.values).map(([k, v]) => [k, isolateLtr(v)]))
      : yearShort.values,
  );
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<MapLibreMap | null>(null);
  const [territories, setTerritories] = useState<Territories | null>(null);
  const [polities, setPolities] = useState<PolityIndex>({});
  const [points, setPoints] = useState<Points | null>(null);
  const [zones, setZones] = useState<Zones | null>(null);
  const [ready, setReady] = useState(false);
  const [hover, setHover] = useState<Hover | null>(null);
  // Disposition compacte (téléphone) : légende en tiroir, calques en menu, infobulle posée en bas,
  // fiche en feuille du bas ; un appui épingle l'infobulle sans ouvrir la fiche.
  const compact = useMediaQuery(COMPACT_QUERY);
  const compactRef = useRef(compact);
  useEffect(() => {
    compactRef.current = compact;
  }, [compact]);
  const [legendOpen, setLegendOpen] = useState(false);
  const [layersOpen, setLayersOpen] = useState(false);
  // Téléphone : la frise se replie derrière la pastille de l'année, pour laisser la carte entière.
  const [timelineOpen, setTimelineOpen] = useState(true);
  // Bureau : légende repliable, gardée repliée d'une visite à l'autre.
  const [legendFolded, foldLegend] = useStoredFlag(LEGEND_FOLDED);
  // Bureau : légende, barre des calques et frise déplaçables par leur poignée (souris ou flèches),
  // position gardée ; le téléphone garde tiroir, menu et frise fixes.
  const legendDrag = useDraggable(LEGEND_OFFSET, !compact);
  const toolbarDrag = useDraggable(TOOLBAR_OFFSET, !compact);
  const timelineDrag = useDraggable(TIMELINE_OFFSET, !compact);
  const { ref: legendDragRef } = legendDrag;
  const { ref: toolbarDragRef } = toolbarDrag;
  const { ref: timelineDragRef } = timelineDrag;
  // Infobulle épinglée par un clic (ou un appui) : reste ouverte, avec le lien Wikipédia.
  // Gardée avec son année : changer d'année la ferme (la forme peut disparaître).
  const [pin, setPin] = useState<(Hover & { year: number }) | null>(null);
  const pinned = pin?.year === year ? pin : null;
  // Territoire de l'infobulle épinglée, lu par le gestionnaire de clic de la carte : au toucher,
  // un second appui sur le même territoire ouvre sa fiche.
  const pinnedSlug = useRef<string | null>(null);
  useEffect(() => {
    pinnedSlug.current = pinned?.kind === "polity" ? pinned.props.slug : null;
  }, [pinned]);
  // Après 2024, dernière année des données, la carte garde les derniers territoires connus.
  const shapeYear = mapYear(year);
  // Sièges que leur zone reconstituée remplace : nom au centre de la zone, sans rond.
  const hidden = useMemo(
    () => hiddenSeats(points?.features ?? [], zones?.features ?? [], shapeYear),
    [points, zones, shapeYear],
  );
  const yearRef = useRef(year);
  useEffect(() => {
    yearRef.current = year;
  }, [year]);
  // Résumés, liens et souverains de la langue affichée, chargés après la carte (3.3).
  const [details, setDetails] = useState<Record<string, PolityDetail>>({});
  // Voisins du siècle affiché (pour écrire leurs noms) et compteur de mouvements de la carte.
  const [neighbours, setNeighbours] = useState<Neighbours | null>(null);
  const [camera, setCamera] = useState<Camera | null>(null);
  // Emplacement de la légende sur la carte : aucun nom n'est écrit dessous.
  const legend = useRef<HTMLDivElement>(null);
  const [legendBox, setLegendBox] = useState<Box | null>(null);
  // Panneau latéral de la dynastie cliquée (3.6b), chargé au premier clic, et bataille située.
  const [selected, setSelected] = useState<string | null>(null);
  // Fiche d'un personnage célèbre (slug) et liste des personnages célèbres : une seule fiche
  // ouverte à la fois, à la place de celle de la dynastie.
  const [figure, setFigure] = useState<string | null>(null);
  const [famousOpen, setFamousOpen] = useState(false);
  const [famousData, setFamousData] = useState<FamousData | null>(null);
  const [panels, setPanels] = useState<Record<string, PolityPanelData> | null>(null);
  const [focus, setFocus] = useState<{ name: string; at: [number, number] } | null>(null);
  const [panelBox, setPanelBox] = useState<Box | null>(null);
  // Frontières actuelles en repère (3.6c), masquables depuis la légende.
  const [showBorders, setShowBorders] = useState(true);
  // Calques de la maquette 02 (3.4) : actifs, données de la langue affichée, boutons.
  const [active, setActive] = useState<readonly LayerKey[]>(initialLayers);
  const [layerData, setLayerData] = useState<LayersData | null>(null);
  // Personnages célèbres : identifiants lus par le gestionnaire de clic de la carte.
  const famousIds = useRef<ReadonlySet<string>>(new Set());
  useEffect(() => {
    famousIds.current = new Set((layerData?.figures ?? []).filter(isFamous).map((f) => f.id));
  }, [layerData]);
  const records = useMemo(() => {
    const index = <T extends { id: string }>(list: readonly T[] = []) =>
      new Map(list.map((r) => [r.id, r]));
    return {
      battles: index(layerData?.battles),
      cities: index(layerData?.cities),
      monuments: index(layerData?.monuments),
      routes: index(layerData?.routes),
      figures: index(layerData?.figures),
    };
  }, [layerData]);
  const [toolbarBox, setToolbarBox] = useState<Box | null>(null);
  // Bas de la barre des calques à sa place par défaut : les fiches s'ouvrent dessous, même si la
  // barre a été déplacée ailleurs.
  const [toolbarBottom, setToolbarBottom] = useState<number | null>(null);
  const toolbarRef = useCallback(
    (el: HTMLElement | null) => {
      toolbarDragRef(el);
      if (!el) return;
      const measure = () => {
        const outer = el.parentElement!.getBoundingClientRect();
        const r = el.getBoundingClientRect();
        setToolbarBox([
          r.left - outer.left,
          r.top - outer.top,
          r.right - outer.left,
          r.bottom - outer.top,
        ]);
        setToolbarBottom(el.offsetTop + el.offsetHeight);
      };
      const observer = new ResizeObserver(measure);
      observer.observe(el);
      window.addEventListener(PANEL_MOVED, measure);
      return () => {
        observer.disconnect();
        window.removeEventListener(PANEL_MOVED, measure);
        setToolbarBox(null);
      };
    },
    [toolbarDragRef],
  );
  // Hauteur du bandeau du bas (frise) : les noms, la fiche et l'attribution restent au-dessus.
  const [bottomInset, setBottomInset] = useState(0);
  // Emplacement réel de la frise (déplaçable sur ordinateur) : les noms l'évitent où qu'elle soit.
  const [timelineBox, setTimelineBox] = useState<Box | null>(null);
  const overlayRef = useCallback(
    (el: HTMLElement | null) => {
      timelineDragRef(el);
      if (!el) return;
      const measure = () => {
        const outer = el.parentElement!.getBoundingClientRect();
        const r = el.getBoundingClientRect();
        setBottomInset(r.height);
        setTimelineBox([
          r.left - outer.left,
          r.top - outer.top,
          r.right - outer.left,
          r.bottom - outer.top,
        ]);
      };
      const observer = new ResizeObserver(measure);
      observer.observe(el);
      window.addEventListener(PANEL_MOVED, measure);
      return () => {
        observer.disconnect();
        window.removeEventListener(PANEL_MOVED, measure);
        setBottomInset(0);
        setTimelineBox(null);
      };
    },
    [timelineDragRef],
  );
  const panelTitle = useRef<HTMLHeadingElement>(null);
  const panelRef = useCallback((el: HTMLElement | null) => {
    if (!el) return;
    const measure = () => {
      const outer = el.parentElement!.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      setPanelBox([
        r.left - outer.left,
        r.top - outer.top,
        r.right - outer.left,
        r.bottom - outer.top,
      ]);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    // Fiche déplacée (ordinateur) : les noms de la carte l'évitent à sa nouvelle place.
    window.addEventListener(PANEL_MOVED, measure);
    return () => {
      observer.disconnect();
      window.removeEventListener(PANEL_MOVED, measure);
      setPanelBox(null);
    };
  }, []);
  useEffect(() => {
    const box = legend.current;
    const frame = container.current?.parentElement;
    if (!box || !frame) return;
    const measure = () => {
      const outer = frame.getBoundingClientRect();
      const r = box.getBoundingClientRect();
      setLegendBox([
        r.left - outer.left,
        r.top - outer.top,
        r.right - outer.left,
        r.bottom - outer.top,
      ]);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    observer.observe(frame);
    // Une légende déplacée (transformée) ne change pas de taille : la remesurer à chaque position.
    window.addEventListener(PANEL_MOVED, measure);
    return () => {
      observer.disconnect();
      window.removeEventListener(PANEL_MOVED, measure);
    };
  }, []);
  const legendRef = useCallback(
    (el: HTMLDivElement | null) => {
      legend.current = el;
      legendDragRef(el);
    },
    [legendDragRef],
  );
  const [legendSlug, setLegendSlug] = useState<string | null>(null);

  useEffect(() => {
    const instance = map.current;
    if (!ready || !instance) return;
    for (const id of BORDER_LAYERS)
      instance.setLayoutProperty(id, "visibility", showBorders ? "visible" : "none");
  }, [ready, showBorders]);

  // Calques affichés ou masqués par leurs boutons ; la liste reste dans l'adresse.
  useEffect(() => {
    const instance = map.current;
    if (ready && instance)
      for (const key of LAYERS)
        for (const id of LAYER_IDS[key])
          instance.setLayoutProperty(id, "visibility", active.includes(key) ? "visible" : "none");
  }, [ready, active]);
  const showLayers = (next: readonly LayerKey[]) => {
    setActive(next);
    replaceParams({ calques: layersParam(next) });
    // Un repère épinglé d'un calque masqué disparaît avec lui.
    setPin(null);
  };
  const toggleLayer = (key: LayerKey) =>
    showLayers(active.includes(key) ? active.filter((k) => k !== key) : [...active, key]);
  const allShown = LAYERS.every((key) => active.includes(key));
  const base = `/atlas/${atlas.slug}`;
  // Territoires et voisins chargés par siècle : un fichier statique par siècle, gardé une fois lu.
  const chunks = useRef(new Map<string, Promise<Collection>>());
  const loadChunk = (kind: "territories" | "neighbours", century: number) => {
    // Hors de la période de l'atlas (préchargement du siècle voisin) : aucun fichier publié.
    if (century < centuryOf(atlas.minYear) || century > centuryOf(LAST_MAP_YEAR))
      return Promise.resolve(EMPTY);
    const key = `${kind}/${century}`;
    // Territoires en topologie (ticket 110), décodés ici ; voisins en GeoJSON.
    const topo = kind === "territories";
    if (!chunks.current.has(key))
      chunks.current.set(
        key,
        fetch(`${base}/${key}${topo ? ".topo" : ""}.json`)
          .then((r) => (r.ok ? r.json() : EMPTY))
          .then((data) =>
            topo && data !== EMPTY ? (decodeTopology(data as Topology) as Collection) : data,
          )
          .catch(() => EMPTY),
      );
    return chunks.current.get(key)!;
  };
  const loadNeighbours = (century: number) => loadChunk("neighbours", century);
  const loadTerritories = (century: number) =>
    loadChunk("territories", century) as Promise<Territories>;
  // Couleur de chaque dynastie, gardée d'un siècle à l'autre (fiche d'une dynastie choisie avant).
  const [colors, setColors] = useState<ReadonlyMap<string, number>>(new Map());
  // Siècle affiché par la carte : le même fichier n'est pas renvoyé à MapLibre, qui recalculerait
  // ses tuiles (survol et clic manqués juste après le chargement).
  const shownTerritories = useRef<Territories | null>(null);
  const showTerritories = (data: Territories) => {
    setColors((previous) => {
      const next = new Map(previous);
      for (const { properties: p } of data.features) next.set(p.slug, p.color);
      return next;
    });
    setTerritories(data);
  };

  // Création de la carte, une seule fois.
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const [{ LngLat, Map, getVersion, setWorkerUrl }, data, index, rawMarks, zones, icons] =
        await Promise.all([
          import("maplibre-gl"),
          loadTerritories(centuryOf(year)),
          fetch(`${base}/polities.json`).then((r) => r.json() as Promise<PolityIndex>),
          // Repères nommés : facultatifs (un atlas peut ne pas en avoir).
          fetch(`${base}/points.json`)
            .then((r) => (r.ok ? (r.json() as Promise<Points>) : (EMPTY as Points)))
            .catch(() => EMPTY as Points),
          // Zones reconstituées autour des repères (décision 0006) : facultatives elles aussi.
          fetch(`${base}/zones.json`)
            .then((r) => (r.ok ? (r.json() as Promise<Zones>) : (EMPTY as Zones)))
            .catch(() => EMPTY as Zones),
          // Icônes des calques, décodées avant la carte (MapLibre les demande pendant le rendu).
          Promise.all(
            (Object.keys(MAP_ICONS) as MapIcon[]).map(
              async (icon) => [icon, await loadIcon(icon).catch(() => null)] as const,
            ),
          ),
        ]);
      if (cancelled || !container.current) return;
      setWorkerUrl(`/vendor/maplibre-gl-worker-${getVersion()}.mjs`);
      showTerritories(data);
      setPolities(index);
      // Chaque repère dans la couleur de son État (celle de sa zone reconstituée).
      const marks = colorPoints(rawMarks, zones.features);
      // Repères communs aux atlas : seuls ceux de la zone sont dessinés et mis en légende.
      const near = marks.features.filter((m) => inExtent(m.geometry.coordinates, atlas.extent));
      const slugs = new Set(near.map((m) => m.properties.slug));
      setPoints({ ...marks, features: near });
      setZones({ ...zones, features: zones.features.filter((z) => slugs.has(z.properties.slug)) });
      const size = () => ({
        width: container.current?.clientWidth || 1,
        height: container.current?.clientHeight || 1,
      });
      const instance = new Map({
        container: container.current,
        style: mapStyle(THEMES[atlas.theme], "/atlas/land.json", year, {
          borders: "/atlas/borders.json",
          relief: "/atlas/relief/{z}/{x}/{y}.webp",
          extent: isRegional(atlas.extent) ? atlas.extent : undefined,
        }),
        center: initialView?.center ?? [...atlas.view.center],
        zoom: initialView?.zoom ?? atlas.view.zoom,
        minZoom: minZoomFor(atlas.extent, size(), VIEW_ZOOM.min),
        maxZoom: VIEW_ZOOM.max,
        // Un atlas régional reste sur sa zone ; seul l'atlas mondial montre le monde entier.
        transformConstrain: ({ lng, lat }, zoom) => {
          const view = constrainView({ lng, lat, zoom }, atlas.extent, size(), VIEW_ZOOM);
          return { center: new LngLat(view.lng, view.lat), zoom: view.zoom };
        },
        // Crédits détaillés (textes, images, emblèmes) sur la page des sources, pas dans les fiches.
        attributionControl: {
          compact: true,
          customAttribution: `<a href="/${locale}/sources">${t("credits")}</a>`,
        },
        renderWorldCopies: !isRegional(atlas.extent),
        dragRotate: false,
        pitchWithRotate: false,
      });
      instance.touchZoomRotate.disableRotation();
      // Survol : repère nommé sous le pointeur (dessiné au-dessus des calques), puis icône ou
      // route d'un calque (avec une marge autour du pointeur), dynastie de l'atlas et voisin en
      // gris. Un calque masqué n'est pas rendu, donc pas trouvé.
      const hit = (event: MapMouseEvent): Hover | null => {
        const { x, y } = event.point;
        // Pointeur arrivé avant la fin du chargement du style : calques pas encore créés.
        if (!instance.getLayer("points")) return null;
        // Hors de la zone, tout est recouvert : rien à survoler.
        if (!inExtent([event.lngLat.lng, event.lngLat.lat], atlas.extent)) {
          instance.getCanvas().style.cursor = "";
          return null;
        }
        // Rond d'un repère : attrapé avec une marge, pour le doigt.
        const near: [[number, number], [number, number]] = [
          [x - HIT_MARGIN, y - HIT_MARGIN],
          [x + HIT_MARGIN, y + HIT_MARGIN],
        ];
        const pointHit = instance.queryRenderedFeatures(near, { layers: ["points"] })[0];
        const onPoint = pointHit !== undefined;
        const marker = onPoint
          ? undefined
          : instance.queryRenderedFeatures(
              [
                [x - HIT_MARGIN, y - HIT_MARGIN],
                [x + HIT_MARGIN, y + HIT_MARGIN],
              ],
              { layers: [...LAYER_HOVER] },
            )[0];
        // Territoires superposés : le plus petit l'emporte, comme au dessin (fill-sort-key).
        const under = marker
          ? []
          : onPoint
            ? [pointHit]
            : instance.queryRenderedFeatures(event.point, { layers: HOVER_LAYERS });
        const feature =
          marker ??
          (under[0]?.layer.id === "territories-fill" ? smallestTerritory(under) : under[0]);
        instance.getCanvas().style.cursor = feature ? "pointer" : "";
        if (!feature) return null;
        const { clientWidth: width, clientHeight: height } = instance.getCanvas();
        const at = { x, y, width, height };
        if (marker)
          return {
            kind: "layer",
            layer: marker.layer.id as (typeof LAYER_HOVER)[number],
            id: String(marker.properties.id),
            ...at,
          };
        if (feature.layer.id === "contested-hatch")
          return {
            kind: "contested",
            props: feature.properties as { key: string; from: number; to: number },
            ...at,
          };
        return feature.layer.id === "points" || feature.layer.id === "zones-fill"
          ? { kind: "point", props: feature.properties as PointProps, ...at }
          : feature.layer.id === "territories-fill"
            ? { kind: "polity", props: feature.properties as TerritoryProps, ...at }
            : { kind: "neighbour", props: feature.properties as NeighbourProps, ...at };
      };
      instance.on("mousemove", (event) => setHover(hit(event)));
      // Noms écrits sur la carte : replacés à chaque image du déplacement ou du zoom.
      let frame = 0;
      const moved = () => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          const { lng, lat } = instance.getCenter();
          const { clientWidth: width, clientHeight: height } = instance.getCanvas();
          setCamera({ zoom: instance.getZoom(), center: [lng, lat], width, height });
        });
      };
      instance.on("move", moved);
      instance.on("resize", moved);
      instance.on("resize", () =>
        instance.setMinZoom(minZoomFor(atlas.extent, size(), VIEW_ZOOM.min)),
      );
      // Cadrage gardé dans l'adresse à la fin de chaque déplacement : une vue partageable.
      instance.on("moveend", () => {
        const { lng, lat } = instance.getCenter();
        replaceParams(viewParams({ zoom: instance.getZoom(), center: [lng, lat] }));
      });
      // Clic ou appui : épingle l'infobulle (son lien « Ouvrir la fiche » devient
      // cliquable) et, sur une dynastie, ouvre aussi son panneau ; hors d'une forme, la ferme.
      instance.on("click", (event) => {
        const target = hit(event);
        const again = target?.kind === "polity" && target.props.slug === pinnedSlug.current;
        if (target?.kind === "polity" && (!compactRef.current || again)) {
          setSelected(target.props.slug);
          setFigure(null);
          setFamousOpen(false);
          setFocus(null);
        }
        // Personnage célèbre (ordinateur) : sa fiche s'ouvre au clic ; au toucher, depuis
        // l'infobulle épinglée.
        if (
          target?.kind === "layer" &&
          target.layer === "figures" &&
          famousIds.current.has(target.id) &&
          !compactRef.current
        ) {
          setFigure(target.id);
          setSelected(null);
          setFamousOpen(false);
        }
        // Second appui (téléphone) : la fiche remplace l'infobulle.
        setPin(
          target && !(compactRef.current && again) ? { ...target, year: yearRef.current } : null,
        );
      });
      instance.getCanvas().addEventListener("mouseleave", () => setHover(null));
      // Un clic (souris, doigt) ne garde pas le focus sur la carte : les flèches restent à la
      // frise. Atteinte au clavier (Tab), la carte garde ses flèches pour se déplacer.
      let pointing = false;
      const canvas = instance.getCanvas();
      canvas.addEventListener("pointerdown", () => (pointing = true));
      canvas.addEventListener("pointerup", () => (pointing = false));
      canvas.addEventListener("focus", () => pointing && canvas.blur());
      instance.on("load", () => {
        // Icônes des calques ajoutées avant toute donnée : ajoutées à la demande
        // (styleimagemissing), les tuiles mises en page avant elles perdaient leurs icônes.
        for (const [id, image] of icons)
          if (image && !instance.hasImage(id))
            instance.addImage(id, image, { pixelRatio: ICON_PIXEL_RATIO });
        // Hachures : motifs ajoutés avant les données, sinon les tuiles déjà mises en page restent
        // sans hachures.
        for (const [id, pattern] of [
          [HATCH.vassal, hatchPattern(4)],
          [HATCH.nominal, hatchPattern(12)],
          [HATCH.contested, hatchPattern(6, 12, 170, true)],
        ] as const)
          if (!instance.hasImage(id)) instance.addImage(id, pattern);
        (instance.getSource("territories") as GeoJSONSource).setData(data as never);
        shownTerritories.current = data;
        (instance.getSource("points") as GeoJSONSource).setData(marks as never);
        (instance.getSource("zones") as GeoJSONSource).setData(zones as never);
        fetch(`${base}/contested.json`)
          .then((r) => (r.ok ? r.json() : null))
          .then((d) => d && (instance.getSource("contested") as GeoJSONSource).setData(d))
          .catch(() => undefined);
        instance.once("idle", () => {
          moved();
          // Téléphone : crédits repliés derrière leur bouton (i), sur une ligne au plus.
          if (compactRef.current) {
            const credits = instance.getContainer().querySelector("details.maplibregl-ctrl-attrib");
            credits?.removeAttribute("open");
            credits?.classList.remove("maplibregl-compact-show");
          }
          setReady(true);
        });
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

  // Infobulle affichée : l'épinglée, sinon celle du survol. Un repère de calque n'en a que si
  // son enregistrement est chargé.
  // Au toucher, pas de survol : seule l'infobulle épinglée par un appui s'affiche.
  const shownTip = pinned ?? (compact ? null : hover);
  const layerTarget = ((): LayerTarget | null => {
    if (shownTip?.kind !== "layer") return null;
    const { layer, id } = shownTip;
    if (layer === "battles" || layer === "naval") {
      const record = records.battles.get(id);
      return record ? { kind: "battle", record } : null;
    }
    if (layer === "cities") {
      const record = records.cities.get(id);
      return record ? { kind: "city", record } : null;
    }
    if (layer === "monuments") {
      const record = records.monuments.get(id);
      return record ? { kind: "monument", record } : null;
    }
    if (layer === "figures") {
      const record = records.figures.get(id);
      return record ? { kind: "figure", record } : null;
    }
    const record = records.routes.get(id);
    return record ? { kind: "route", record } : null;
  })();
  const tip = shownTip?.kind === "layer" && !layerTarget ? null : shownTip;
  // Infobulle de l'autre côté du pointeur près des bords droit et bas.
  const flipX = tip ? tip.x > tip.width - 330 : false;
  const flipY = tip ? tip.y > tip.height - bottomInset - 320 : false;

  const highlighted = legendSlug ?? (tip?.kind === "polity" ? tip.props.slug : selected);
  const highlightedNeighbour = tip?.kind === "neighbour" ? tip.props.en : null;
  const century = centuryOf(year);

  // Territoires du siècle courant, préchargement des siècles voisins (lecture, boutons ±10).
  useEffect(() => {
    if (!ready) return;
    let current = true;
    void loadTerritories(century).then((data) => {
      if (!current || data === shownTerritories.current) return;
      shownTerritories.current = data;
      (map.current?.getSource("territories") as GeoJSONSource | undefined)?.setData(data as never);
      showTerritories(data);
    });
    void loadTerritories(century + 100);
    void loadTerritories(century - 100);
    return () => {
      current = false;
    };
    // loadTerritories ne dépend que de l'atlas.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [century, ready]);

  // Voisins du siècle courant (et préchargement du suivant pour la lecture automatique).
  useEffect(() => {
    if (!ready) return;
    let current = true;
    void loadNeighbours(century).then((data) => {
      if (!current) return;
      (map.current?.getSource("neighbours") as GeoJSONSource | undefined)?.setData(data as never);
      setNeighbours(data as Neighbours);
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

  // Calques (3.4) : un fichier par langue, après la carte ; les sources GeoJSON sont remplies une
  // fois, l'année ne change que les filtres.
  useEffect(() => {
    if (!ready) return;
    let current = true;
    fetch(`${base}/layers.${locale}.json`)
      .then((r) => (r.ok ? (r.json() as Promise<LayersData>) : null))
      .then((data) => {
        if (!current || !data) return;
        setLayerData(data);
        const geo = layersGeoJson(data);
        for (const id of LAYER_SOURCES)
          (map.current?.getSource(id) as GeoJSONSource | undefined)?.setData(geo[id] as never);
      })
      .catch(() => undefined);
    return () => {
      current = false;
    };
    // base ne dépend que de l'atlas.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, locale]);

  // Panneau latéral : un fichier par langue, chargé au premier clic sur une dynastie.
  const wantsPanels = selected !== null;
  useEffect(() => {
    if (!wantsPanels) return;
    let current = true;
    fetch(`${base}/panel.${locale}.json`)
      .then((r) => (r.ok ? (r.json() as Promise<Record<string, PolityPanelData>>) : {}))
      .then((data) => current && setPanels(data))
      .catch(() => undefined);
    return () => {
      current = false;
    };
    // base ne dépend que de l'atlas ; le fichier n'est demandé qu'une fois par langue.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wantsPanels, locale]);

  // Illustrations (portraits) : un fichier sans langue, chargé au premier besoin.
  const [images, setImages] = useState<Record<string, PageImage> | null>(null);
  const tipIsFigure = pin?.kind === "layer" || hover?.kind === "layer";
  const wantsImages = figure !== null || selected !== null || tipIsFigure;
  useEffect(() => {
    if (!wantsImages) return;
    let current = true;
    fetch(`${base}/images.json`)
      .then((r) => (r.ok ? (r.json() as Promise<Record<string, PageImage>>) : {}))
      .then((data) => current && setImages((known) => known ?? data))
      .catch(() => undefined);
    return () => {
      current = false;
    };
    // base ne dépend que de l'atlas ; le navigateur garde le fichier en cache.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wantsImages]);

  // Fiches des personnages célèbres : chargées à l'ouverture de la première.
  const wantsFamous = figure !== null;
  useEffect(() => {
    if (!wantsFamous) return;
    let current = true;
    fetch(`${base}/famous.${locale}.json`)
      .then((r) => (r.ok ? (r.json() as Promise<FamousData>) : {}))
      .then((data) => current && setFamousData(data))
      .catch(() => undefined);
    return () => {
      current = false;
    };
    // base ne dépend que de l'atlas ; le fichier n'est demandé qu'une fois par langue.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wantsFamous, locale]);
  const openFigure = (f: FamousFigure) => {
    setFigure(f.id);
    setSelected(null);
    setFamousOpen(false);
    setPin(null);
  };
  // Situe un personnage : année et vol vers son lieu, repère pulsant à son nom.
  const locateFigure = (f: FamousFigure, at: number) => {
    onYear?.(at);
    setFocus({ name: f.n, at: f.at });
    const instance = map.current;
    instance?.flyTo({ center: f.at, zoom: Math.max(instance.getZoom(), 4.5) });
  };
  const shownFigure = figure ? records.figures.get(figure) : undefined;

  // Échap ferme l'infobulle épinglée et le panneau.
  useEffect(() => {
    const close = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setPin(null);
      setSelected(null);
      setFocus(null);
      setLegendOpen(false);
      setLayersOpen(false);
      setFigure(null);
      setFamousOpen(false);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);

  // Changement d'année ou de survol : simples filtres, sans réseau. Appliqués dès que la carte est
  // prête, même si une source charge encore (isStyleLoaded serait faux pendant le chargement des
  // voisins d'un siècle : l'année affichée resterait l'ancienne).
  useEffect(() => {
    const instance = map.current;
    if (!ready || !instance) return;
    for (const id of TERRITORY_LAYERS) instance.setFilter(id, yearFilter(shapeYear));
    instance.setFilter("points", pointsFilter(shapeYear, hidden));
    instance.setFilter("territories-highlight", highlightFilter(shapeYear, highlighted));
    instance.setFilter("territories-occupied", occupiedFilter(shapeYear));
    instance.setFilter("territories-hatch", subordinateFilter(shapeYear));
    instance.setFilter(
      "neighbours-highlight",
      neighbourHighlightFilter(shapeYear, highlightedNeighbour),
    );
  }, [shapeYear, ready, highlighted, highlightedNeighbour, hidden]);

  // Téléphone : contour des zones grises caché à l'échelle du continent.
  useEffect(() => {
    const instance = map.current;
    if (!ready || !instance) return;
    instance.setPaintProperty("zones-line", "line-opacity", zoneLineOpacity(compact));
  }, [ready, compact]);

  // Calques de l'année : batailles de la décennie, monuments construits,
  // capitales et routes en place.
  useEffect(() => {
    const instance = map.current;
    if (!ready || !instance) return;
    for (const [id, filter] of Object.entries(layerFilters(year))) instance.setFilter(id, filter);
  }, [year, ready]);

  const shown = useMemo(
    () => (territories ? visiblePolities(territories.features, shapeYear) : []),
    [territories, shapeYear],
  );
  // Clé des hachures dans la légende, si un territoire de l'année est sous suzeraineté.
  const hasSubordinate = useMemo(
    () =>
      territories?.features.some(
        ({ properties: p }) =>
          p.from <= shapeYear &&
          shapeYear <= p.to &&
          (p.control === "vassal" || p.control === "nominal"),
      ) ?? false,
    [territories, shapeYear],
  );
  const zoneColor = useMemo(
    () => new Map((zones?.features ?? []).map((f) => [f.properties.slug, f.properties.color ?? 0])),
    [zones],
  );
  const shownPoints = useMemo(
    () => (points ? visiblePoints(points.features, shapeYear) : []),
    [points, shapeYear],
  );
  const colorOf = (slug: string) => colors.get(slug) ?? 0;
  // Libellés Wikidata souvent en minuscule (« califat abbasside ») : majuscule initiale à l'affichage.
  const capitalize = (name: string) => name.charAt(0).toLocaleUpperCase(locale) + name.slice(1);
  const nameOf = (slug: string) =>
    capitalize(polities[slug]?.name[locale] ?? polities[slug]?.name.en ?? slug);
  // État dépendant : mention entre parenthèses, « protectorat français », jusqu'à l'indépendance.
  const mentionOf = (key: string | undefined) => (key ? t(`dependency.${key}`) : null);
  // Mentions d'une dynastie à l'année (Maroc de 1912 à 1955 : zones française et espagnole).
  const mentionsAt = (slug: string) => [
    ...new Set(
      (territories?.features ?? [])
        .filter(({ properties: p }) => p.slug === slug && p.from <= shapeYear && shapeYear <= p.to)
        .flatMap(({ properties: p }) => (p.dependency ? [mentionOf(p.dependency)!] : [])),
    ),
  ];
  // Noms des dynasties, des voisins et des mers, placés sans chevauchement (3.6).
  const labels = useMemo(() => {
    if (!camera || !territories) return [];
    const scale = pxPerDegree(camera.zoom);
    const candidates: LabelCandidate[] = [];
    const add = (
      key: string,
      at: [number, number],
      radius: number,
      lines: string[],
      kind: LabelCandidate["kind"],
      priority: number,
    ) => {
      const { x, y } = projectPoint(at, camera);
      candidates.push({ key, x, y, radius, lines, kind, priority });
    };
    // Une dynastie : sa plus grande forme de l'année (hors formes prolongées après sa fin).
    const largest = new Map<string, TerritoryProps>();
    for (const { properties: p } of territories.features)
      if (
        p.from <= shapeYear &&
        shapeYear <= p.to &&
        p.beyondEnd === undefined &&
        p.lr !== undefined
      )
        if ((largest.get(p.slug)?.lr ?? -1) < p.lr) largest.set(p.slug, p);
    for (const [slug, p] of largest) {
      const radius = p.lr! * scale;
      const lines = [nameOf(slug).toLocaleUpperCase(locale)];
      const mention = mentionOf(p.dependency);
      // Dépendance en second ; une seule langue sur la carte, celle de la page.
      if (mention) lines.push(`(${mention})`);
      add(`p:${slug}`, [p.lx!, p.ly!], radius, lines, "polity", 1_000_000 + radius);
    }
    const neighbourLargest = new Map<string, NeighbourProps>();
    for (const { properties: p } of neighbours?.features ?? [])
      if (p.from <= shapeYear && shapeYear <= p.to && p.lr !== undefined)
        if ((neighbourLargest.get(p.en)?.lr ?? -1) < p.lr) neighbourLargest.set(p.en, p);
    for (const [en, p] of neighbourLargest)
      add(
        `n:${en}`,
        [p.lx!, p.ly!],
        p.lr! * scale,
        [capitalize(p[locale] || p.en).toLocaleUpperCase(locale)],
        "neighbour",
        p.lr! * scale,
      );
    // Repères nommés : nom et siège sous le rond (rayon 7 px), un repère par siège. Aucun nom
    // n'est écrit sur un rond. Repère à zone reconstituée : son nom une seule fois, au centre de
    // sa plus grande zone de l'année ; un siège resté visible garde son rond, son nom et son lieu.
    const markers: Box[] = [];
    const anchors = zoneAnchors(zones?.features ?? [], shapeYear);
    // Sièges cachés par leur zone : place de repli du nom quand le centre de la zone est hors de
    // l'écran (zoom serré sur Fès).
    const seatsOf = new Map<string, { x: number; y: number }[]>();
    for (const { properties: p, geometry } of points?.features ?? []) {
      if (p.from > shapeYear || shapeYear > p.to) continue;
      if (hidden.includes(p.k ?? -1)) {
        const list = seatsOf.get(p.slug) ?? [];
        list.push(projectPoint(geometry.coordinates, camera));
        seatsOf.set(p.slug, list);
        continue;
      }
      const place = { fr: p.pfr, en: p.pen, ar: p.par }[locale];
      const lines = [capitalize(p[locale] || p.en), ...(place ? [place] : [])];
      const { x, y } = projectPoint(geometry.coordinates, camera);
      markers.push([x - 9, y - 9, x + 9, y + 9]);
      candidates.push({
        key: `m:${p.slug}:${geometry.coordinates.join(",")}`,
        x,
        y: y + 10 + (lines.length * 11 * 1.3) / 2,
        radius: 0,
        lines,
        kind: "point",
        priority: 600_000,
      });
    }
    const named = new Set<string>();
    for (const { properties: p } of zones?.features ?? []) {
      const at = anchors.get(p.slug);
      if (!at || named.has(p.slug)) continue;
      named.add(p.slug);
      const slug = p.slug;
      // Sous les mers, repères de l'œil ; les États de l'atlas avant les voisins. Le centre de la
      // zone d'abord, puis ses sièges (centre hors de l'écran ou sous la frise).
      const priority = p.atlas ? 450_000 : 440_000;
      [projectPoint(at, camera), ...(seatsOf.get(slug) ?? [])].forEach(({ x, y }, i) =>
        candidates.push({
          key: `z:${slug}`,
          x,
          y,
          radius: 0,
          lines: [capitalize(p[locale] || p.en)],
          kind: "zone",
          priority: priority - i,
        }),
      );
    }
    for (const sea of SEAS)
      add(`s:${sea.key}`, [...sea.at], 0, [t(`seas.${sea.key}`)], "sea", 500_000);
    // Personnages célèbres vivants l'année choisie : nom sous le médaillon, les plus connus
    // d'abord ; jamais sur un médaillon.
    if (active.includes("figures") && camera.zoom >= FAMOUS_LABEL_ZOOM)
      for (const f of layerData?.figures ?? []) {
        if (!f.f || f.from > year || year > f.to) continue;
        const { x, y } = projectPoint(f.at, camera);
        markers.push([x - 11, y - 11, x + 11, y + 11]);
        candidates.push({
          key: `f:${f.id}`,
          x,
          y: y + 12 + (11 * 1.3) / 2,
          radius: 0,
          lines: [f.n],
          kind: "figure",
          priority: 550_000 + f.r,
        });
      }
    // Bataille située depuis le panneau : son repère et son nom restent lisibles.
    const focusAt = focus && projectPoint(focus.at, camera);
    const focusBox: Box | null = focusAt && [
      focusAt.x - 80,
      focusAt.y - 16,
      focusAt.x + 80,
      focusAt.y + 34,
    ];
    const bottomBox: Box | null =
      timelineBox ??
      (bottomInset > 0 ? [0, camera.height - bottomInset, camera.width, camera.height] : null);
    const obstacles = [
      ...[legendBox, panelBox, focusBox, bottomBox, toolbarBox].filter((b): b is Box => b !== null),
      ...markers,
    ];
    const [west, south, east, north] = atlas.extent;
    const min = projectPoint([west, north], camera);
    const max = projectPoint([east, south], camera);
    const inside = candidates.filter(
      ({ x, y }) => x >= min.x && x <= max.x && y >= min.y && y <= max.y,
    );
    return placeLabels(inside, camera.width, camera.height, obstacles);
    // nameOf et capitalize ne dépendent que de polities et locale.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    camera,
    territories,
    neighbours,
    points,
    hidden,
    zones,
    year,
    polities,
    locale,
    legendBox,
    panelBox,
    focus,
    bottomInset,
    toolbarBox,
    timelineBox,
    active,
    layerData,
    atlas.extent,
  ]);

  // États encore en place : pas de date de fin sur Wikidata (« depuis 1962 »).
  const datesOf = (slug: string) => {
    const p = polities[slug];
    if (p?.start == null) return null;
    return p.end != null
      ? t("dates", { start: yearText(p.start, locale), end: yearText(p.end, locale) })
      : t("since", { start: yearText(p.start, locale) });
  };
  // Mêmes dates en calendrier hégirien (« 447 – 542 H »), sauf avant l'Hégire.
  // Bornes de la frise des souverains : dates de la dynastie, à défaut celles des règnes.
  const spanOf = (slug: string) => {
    const p = polities[slug];
    const reigns = details[slug]?.rulers ?? [];
    const start = p?.start ?? Math.min(...reigns.map(([, from]) => from), year);
    const end = p?.end ?? Math.max(new Date().getFullYear(), ...reigns.map(([, , to]) => to));
    return { start, end };
  };
  const hijriOf = (slug: string) => {
    if (!atlas.calendars.includes("hijri")) return null;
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
      data-map-page
      data-ready={ready}
      className="relative min-h-[28rem] flex-1"
      // Contrôles MapLibre du bas (attribution) au-dessus de la frise (globals.css).
      style={{ "--map-bottom": `${bottomInset}px` } as CSSProperties}
    >
      {/* MapLibre impose position: relative à son conteneur : il remplit donc un parent absolu. */}
      <div className="absolute inset-0">
        <div ref={container} className="h-full w-full" />
      </div>

      {/* Noms sur la carte : HTML aux polices du site (l'arabe est mis en forme par le navigateur),
          linéale grasse comme la maquette 02 : Inter, IBM Plex Sans Arabic. */}
      <div
        data-testid="map-labels"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {labels.map((label) => (
          <div
            key={label.key}
            data-label={label.key}
            className={`absolute text-center leading-tight whitespace-nowrap ${
              label.kind === "sea"
                ? "font-body text-muted/80 italic"
                : label.kind === "figure"
                  ? "font-body font-semibold text-[#d9c2f0]"
                  : label.kind === "zone"
                    ? "font-body text-muted/80 font-semibold italic"
                    : label.kind === "neighbour" || label.kind === "point"
                      ? "font-body text-muted/75 font-semibold tracking-wide"
                      : "font-body text-text font-bold tracking-wide"
            }`}
            style={{
              left: label.x,
              top: label.y,
              fontSize: label.size,
              transform: "translate(-50%, -50%)",
              textShadow: "0 0 3px rgb(0 0 0 / 0.9), 0 0 8px rgb(0 0 0 / 0.6)",
            }}
          >
            {label.lines.map((line, i) => (
              <div key={i} dir="auto" style={i > 0 ? { fontSize: "0.75em" } : undefined}>
                {line}
              </div>
            ))}
          </div>
        ))}
        {focus &&
          camera &&
          (() => {
            const { x, y } = projectPoint(focus.at, camera);
            return (
              <div
                data-testid="map-focus"
                className="absolute flex flex-col items-center"
                style={{ left: x, top: y, transform: "translate(-50%, -50%)" }}
              >
                <span className="bg-accent/30 border-accent text-accent flex size-7 animate-pulse items-center justify-center rounded-full border-2 text-sm">
                  ⚔
                </span>
                <span
                  className="font-body text-text mt-1 text-xs whitespace-nowrap"
                  style={{ textShadow: "0 0 3px rgb(0 0 0 / 0.9), 0 0 8px rgb(0 0 0 / 0.6)" }}
                >
                  {focus.name}
                </span>
              </div>
            );
          })()}
      </div>

      {tip && (
        <div
          role={pinned ? "dialog" : "tooltip"}
          aria-label={pinned ? t("pinnedLabel") : undefined}
          data-testid="map-tooltip"
          data-pinned={pinned ? "true" : undefined}
          data-docked={compact ? "true" : undefined}
          className={`border-line bg-surface/95 absolute z-30 rounded-lg border px-3 py-2.5 text-sm shadow-xl backdrop-blur ${
            compact ? "inset-x-2 max-h-[40%] overflow-y-auto" : "w-80 max-w-[90vw]"
          } ${pinned ? "pointer-events-auto" : "pointer-events-none"}`}
          // Bureau : à côté du pointeur, en pixels du canvas (repère gauche-haut, identique en LTR
          // et en RTL). Téléphone : posée au-dessus de la frise, sur toute la largeur.
          style={
            compact
              ? { bottom: bottomInset + 8 }
              : {
                  left: flipX ? tip.x - 14 : tip.x + 14,
                  top: flipY ? tip.y - 14 : tip.y + 14,
                  transform: `translate(${flipX ? "-100%" : "0"}, ${flipY ? "-100%" : "0"})`,
                }
          }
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
            (() => {
              const slug = tip.props.slug;
              const detail = details[slug];
              const emblem = polities[slug]?.emblem;
              const now = rulersAt(detail?.rulers ?? [], year);
              // Figures notables : les plus longs règnes, hors souverain de l'année.
              const notable = (detail?.rulers ?? [])
                .filter((r) => !now.includes(r))
                .sort((a, b) => b[2] - b[1] - (a[2] - a[1]))
                .slice(0, 2)
                .map(([name]) => name);
              return (
                <>
                  <div className="flex items-start gap-3">
                    {emblem ? (
                      // Vignette Commons déjà à la bonne taille : pas d'optimisation Next.js nécessaire.
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        data-testid="map-emblem"
                        src={emblem.src}
                        // Fichier disparu de Commons : médaillon vide plutôt qu'une image cassée.
                        onError={(event) => (event.currentTarget.style.visibility = "hidden")}
                        alt={t("emblemAlt", { name: nameOf(slug) })}
                        // Médaillon clair : emblèmes au trait noir ou sur fond transparent lisibles.
                        className="ring-accent/70 size-12 shrink-0 rounded-full bg-white/90 object-contain p-1 ring-2"
                        loading="lazy"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="ring-accent/70 size-12 shrink-0 rounded-full ring-2"
                        style={{ backgroundColor: POLITY_PALETTE[tip.props.color] }}
                      />
                    )}
                    <div className="min-w-0">
                      <p className="text-text text-base leading-tight font-bold">
                        {nameOf(slug)}
                        {tip.props.dependency && (
                          <span data-testid="map-dependency" className="font-normal">
                            {" "}
                            ({mentionOf(tip.props.dependency)})
                          </span>
                        )}
                      </p>
                      {datesOf(slug) && (
                        <p data-testid="map-dates" className="text-muted text-xs">
                          (
                          {hijriOf(slug) && (
                            <>
                              <span dir="ltr">{hijriOf(slug)}</span>
                              {" / "}
                            </>
                          )}
                          <span dir="ltr">{datesOf(slug)}</span>)
                        </p>
                      )}
                      {detail?.capitals && (
                        <p data-testid="map-capitals" className="text-muted text-xs">
                          {detail.capitals.join(" / ")}
                        </p>
                      )}
                    </div>
                  </div>
                  {tip.props.overlord &&
                    !tip.props.dependency &&
                    (tip.props.control === "vassal" || tip.props.control === "nominal") && (
                      <p className="text-muted mt-1 text-xs">
                        {t(tip.props.control, { overlord: nameOf(tip.props.overlord) })}
                      </p>
                    )}
                  {tip.props.control === "occupe" && (
                    <p className="text-muted mt-1 text-xs">{t("occupe")}</p>
                  )}
                  {tip.props.beyondEnd !== undefined && (
                    <p data-testid="map-beyond-end" className="text-muted mt-1 text-xs">
                      {t("beyondEnd", { end: tip.props.beyondEnd, to: tip.props.to })}
                    </p>
                  )}
                  {tip.props.note && (
                    <p data-testid="map-note" className="text-muted mt-1 text-xs">
                      {t(`notes.${tip.props.note}`)}
                    </p>
                  )}
                  {(now.length > 0 || detail?.summary || notable.length > 0) && (
                    <div className="border-line mt-2 space-y-1.5 border-t pt-2 text-xs">
                      {now.length > 0 && (
                        <div>
                          <p className="text-text font-semibold">{t("currentRuler")}</p>
                          {now.map(([name, from, to]) => (
                            <p
                              key={`${name}-${from}`}
                              data-testid="map-ruler"
                              className="text-text/90"
                            >
                              {name}{" "}
                              <span className="text-muted" dir="ltr">
                                ({t("dates", { start: from, end: to })})
                              </span>
                            </p>
                          ))}
                        </div>
                      )}
                      {detail?.summary && (
                        <div>
                          <p className="text-text font-semibold">{t("summaryTitle")}</p>
                          <p data-testid="map-summary" className="text-text/90 leading-snug">
                            {detail.summary}
                          </p>
                        </div>
                      )}
                      {notable.length > 0 && (
                        <p>
                          <span className="text-text font-semibold">{t("notableFigures")}</span>{" "}
                          <span className="text-text/90">{notable.join(", ")}</span>
                        </p>
                      )}
                    </div>
                  )}
                  {pinned ? (
                    <div className="border-line mt-2 border-t pt-1.5 text-end text-xs">
                      {/* Ouvre la fiche latérale (ou la feuille sur téléphone) de la dynastie. */}
                      <button
                        type="button"
                        data-testid="map-see-full"
                        onClick={() => {
                          setSelected(slug);
                          setPin(null);
                          panelTitle.current?.focus();
                        }}
                        className="text-accent hover:text-text underline-offset-2 hover:underline"
                      >
                        {t("seeFull")}
                      </button>
                    </div>
                  ) : (
                    <p className="border-line text-accent mt-2 border-t pt-1.5 text-end text-xs">
                      {t("seeFullHint")}
                    </p>
                  )}
                </>
              );
            })()
          ) : tip.kind === "layer" ? (
            layerTarget && (
              <LayerTooltip
                hijri={atlas.calendars.includes("hijri")}
                target={layerTarget}
                image={layerTarget.kind === "figure" ? images?.[layerTarget.record.id] : undefined}
                year={year}
                pinned={pinned !== null}
                nameOf={nameOf}
                onOpenFigure={(f) => {
                  openFigure(f);
                  panelTitle.current?.focus();
                }}
              />
            )
          ) : tip.kind === "contested" ? (
            <>
              <p data-testid="map-contested" className="text-text font-semibold">
                {t(`contested.${tip.props.key}`)}
              </p>
              <p className="text-muted text-xs">{t("contestedZone")}</p>
              <p data-testid="map-note" className="text-muted mt-1 text-xs">
                {t(`notes.${tip.props.key}`)}
              </p>
            </>
          ) : tip.kind === "point" ? (
            ((props: PointProps) => (
              <>
                <p className="text-text flex items-center gap-2 font-semibold">
                  <span
                    aria-hidden="true"
                    className={`inline-block size-3 shrink-0 rounded-full ${
                      props.atlas ? "bg-accent" : "bg-muted"
                    }`}
                    style={
                      props.atlas && zoneColor.has(props.slug)
                        ? { backgroundColor: POLITY_PALETTE[zoneColor.get(props.slug)!] }
                        : undefined
                    }
                  />
                  {capitalize(props[locale] || props.en)}
                </p>
                {(() => {
                  const place = { fr: props.pfr, en: props.pen, ar: props.par }[locale];
                  return place ? (
                    <p data-testid="map-seat" className="text-muted">
                      {t(props.approx ? "seats" : "seat", {
                        place,
                        start: props.start,
                        end: props.end,
                      })}
                    </p>
                  ) : (
                    <p className="text-muted" dir="ltr">
                      {t("dates", {
                        start: yearText(props.start, locale),
                        end: yearText(props.end, locale),
                      })}
                    </p>
                  );
                })()}
                <p data-testid="map-extent" className="text-muted text-xs">
                  {t(props.approx ? "extentApprox" : "extentUnknown")}
                </p>
                {!props.atlas && (
                  <p className="text-muted text-xs">{t("neighbour", { atlas: atlas.slug })}</p>
                )}
                {props.src && (
                  <p data-testid="map-point-source" className="text-muted mt-1 text-xs">
                    {t("pointSource", { source: props.src })}
                  </p>
                )}
              </>
            ))(tip.props.approx ? withSeats(tip.props, shownPoints) : tip.props)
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
                {t("dates", {
                  start: yearText(tip.props.start, locale),
                  end: yearText(tip.props.end, locale),
                })}
              </p>
              <p className="text-muted text-xs">{t("neighbour", { atlas: atlas.slug })}</p>
            </>
          )}
        </div>
      )}

      <div
        ref={legendRef}
        data-testid="legend-panel"
        hidden={compact && !legendOpen}
        className={`border-line bg-surface/95 absolute overflow-auto border p-3 text-sm shadow-xl backdrop-blur ${
          compact
            ? "inset-y-0 start-0 z-40 w-[85%] max-w-xs rounded-e-lg"
            : "start-3 top-3 max-h-[60%] max-w-64 rounded-lg"
        }`}
        style={compact ? { bottom: bottomInset } : legendDrag.style}
        data-moved={legendDrag.moved || undefined}
      >
        <div className="mb-2 flex items-start gap-2">
          {!compact && (
            <DragHandle
              drag={legendDrag}
              label={t("legendMove")}
              testId="legend-drag"
              className="-ms-1"
            />
          )}
          <h2 className="text-accent font-heading min-w-0 flex-1">
            {t("legend", { year: yearText(year, locale) })}
          </h2>
          {!compact && (
            <ResetPlace drag={legendDrag} label={t("legendReset")} testId="legend-reset" />
          )}
          {compact ? (
            <button
              type="button"
              data-testid="legend-close"
              onClick={() => setLegendOpen(false)}
              aria-label={t("close")}
              className="text-muted hover:text-text -me-1 flex size-11 items-center justify-center text-2xl leading-none"
            >
              ×
            </button>
          ) : (
            <button
              type="button"
              data-testid="legend-fold"
              aria-expanded={!legendFolded}
              onClick={() => foldLegend(!legendFolded)}
              aria-label={legendFolded ? t("legendUnfold") : t("legendFold")}
              title={legendFolded ? t("legendUnfold") : t("legendFold")}
              className="text-muted hover:text-text -me-1 leading-none"
            >
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className={`size-5 transition-transform ${legendFolded ? "" : "rotate-180"}`}
                fill="none"
              >
                <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="1.8" />
              </svg>
            </button>
          )}
        </div>
        {!compact && legendFolded ? null : shown.length === 0 && shownPoints.length === 0 ? (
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
                  <span>
                    {nameOf(slug)}
                    {mentionsAt(slug).length > 0 && (
                      <span className="text-muted"> ({mentionsAt(slug).join(" · ")})</span>
                    )}
                  </span>
                </li>
              ))}
              {shownPoints
                // Une dynastie à la fois par forme connue et par zone (Aksoum) : une seule entrée.
                .filter(
                  (p, i) =>
                    !shown.includes(p.slug) &&
                    shownPoints.findIndex((q) => q.slug === p.slug) === i,
                )
                .map((p) => (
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
                      // Dynastie avec une zone reconstituée : sa couleur sur la carte.
                      style={
                        p.atlas && zoneColor.has(p.slug)
                          ? { backgroundColor: POLITY_PALETTE[zoneColor.get(p.slug)!] }
                          : undefined
                      }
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
              <li
                data-testid="map-legend-unknown"
                className="text-muted flex items-center gap-2 px-1"
              >
                <span
                  aria-hidden="true"
                  className="border-line inline-block size-3 shrink-0 rounded-sm border"
                  style={{ backgroundColor: landColor(THEMES[atlas.theme]) }}
                />
                <span>{t("noBorder")}</span>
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
            {shapeYear < year && (
              <p data-testid="map-last-year" className="text-muted mt-2 text-xs">
                {t("lastYear", { year: shapeYear })}
              </p>
            )}
            <p className="text-muted mt-2 text-xs">{t("hint")}</p>
          </>
        )}
        <label
          hidden={!compact && legendFolded}
          className="text-muted hover:text-text border-line mt-2 flex cursor-pointer items-center gap-2 border-t pt-2 text-xs"
        >
          <input
            type="checkbox"
            data-testid="borders-toggle"
            checked={showBorders}
            onChange={(event) => setShowBorders(event.target.checked)}
            className="accent-accent"
          />
          <span
            aria-hidden="true"
            className="border-text/60 inline-block w-4 border-t border-dashed"
          />
          {t("borders")}
        </label>
      </div>

      {/* Boutons des calques, en haut côté fin comme la maquette 02 ; la fiche s'ouvre dessous. */}
      <div
        ref={toolbarRef}
        id="map-layers"
        role="toolbar"
        aria-label={t("layers.label")}
        data-testid="map-layers"
        hidden={compact && !layersOpen}
        style={compact ? undefined : toolbarDrag.style}
        data-moved={toolbarDrag.moved || undefined}
        className={`absolute end-3 flex gap-1.5 ${
          compact
            ? "border-line bg-surface/95 bottom-[calc(var(--map-bottom)+0.5rem)] z-30 max-h-[calc(100%-1rem-var(--map-bottom))] w-56 flex-col overflow-y-auto rounded-lg border p-2 shadow-xl"
            : "top-3 z-20 max-w-[calc(100%-18rem)] flex-wrap justify-end"
        }`}
      >
        {!compact && (
          <span className="border-line bg-surface/95 flex items-center gap-1 rounded-full border px-1.5 shadow-xl backdrop-blur">
            <DragHandle drag={toolbarDrag} label={t("layers.move")} testId="layers-drag" />
            <ResetPlace drag={toolbarDrag} label={t("layers.reset")} testId="layers-reset" />
          </span>
        )}
        <button
          type="button"
          data-testid="layers-all"
          onClick={() => showLayers(allShown ? [] : LAYERS)}
          className={`border-line bg-surface/95 text-text flex items-center gap-1.5 rounded-md border px-2.5 text-xs font-semibold shadow-lg backdrop-blur ${
            compact ? "min-h-11 text-sm" : "py-1"
          }`}
        >
          <span aria-hidden="true">{allShown ? "○" : "●"}</span>
          {allShown ? t("layers.hideAll") : t("layers.showAll")}
        </button>
        {LAYERS.map((key) => {
          const on = active.includes(key);
          const icon: MapIcon | null =
            key === "battles"
              ? "icon-battle"
              : key === "naval"
                ? "icon-naval"
                : key === "monuments"
                  ? "icon-monument"
                  : key === "cities"
                    ? "icon-city"
                    : key === "figures"
                      ? "icon-figure"
                      : null;
          return (
            <button
              key={key}
              type="button"
              data-layer={key}
              aria-pressed={on}
              onClick={() => toggleLayer(key)}
              title={key === "battles" || key === "naval" ? t("layers.battleHint") : undefined}
              className={`border-line flex items-center gap-1.5 rounded-md border px-2.5 text-xs shadow-lg backdrop-blur transition-colors ${
                compact ? "min-h-11 text-sm" : "py-1"
              } ${
                on
                  ? "bg-surface/95 text-text"
                  : "bg-surface/60 text-muted hover:text-text opacity-75"
              }`}
            >
              {icon ? (
                // Icône SVG du site, en data: : pas d'optimisation Next.js nécessaire.
                // eslint-disable-next-line @next/next/no-img-element
                <img src={iconUrl(icon)} alt="" aria-hidden="true" className="size-4" />
              ) : (
                <span aria-hidden="true" className="bg-accent inline-block h-0.5 w-3.5 rounded" />
              )}
              {t(`layers.${key}`)}
            </button>
          );
        })}
        <button
          type="button"
          data-testid="famous-toggle"
          aria-pressed={famousOpen}
          onClick={() => {
            setFamousOpen(!famousOpen);
            setSelected(null);
            setFigure(null);
            setLayersOpen(false);
          }}
          className={`border-line bg-surface/95 text-text flex items-center gap-1.5 rounded-md border px-2.5 text-xs font-semibold shadow-lg backdrop-blur ${
            compact ? "min-h-11 text-sm" : "py-1"
          } ${famousOpen ? "border-accent" : ""}`}
        >
          {/* Icône SVG du site, en data: : pas d'optimisation Next.js nécessaire. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={iconUrl("icon-figure")} alt="" aria-hidden="true" className="size-4" />
          {t("famous.button")}
        </button>
      </div>

      {famousOpen && layerData && (
        <FamousList
          ref={panelRef}
          titleRef={panelTitle}
          sheet={compact}
          topInset={toolbarBottom !== null && !compact ? toolbarBottom + 8 : undefined}
          bottomInset={bottomInset}
          figures={layerData.figures}
          year={year}
          onClose={() => setFamousOpen(false)}
          onOpen={(f) => {
            openFigure(f);
            locateFigure(f, yearFor(f, year));
          }}
        />
      )}
      {shownFigure && isFamous(shownFigure) && (
        <FigurePanel
          hijri={atlas.calendars.includes("hijri")}
          ref={panelRef}
          titleRef={panelTitle}
          sheet={compact}
          topInset={toolbarBottom !== null && !compact ? toolbarBottom + 8 : undefined}
          bottomInset={bottomInset}
          figure={shownFigure}
          fullHref={`/${atlas.slug}/figures/${shownFigure.id}`}
          image={images?.[shownFigure.id]}
          famous={famousData?.[shownFigure.id] ?? (famousData ? {} : undefined)}
          year={year}
          nameOf={nameOf}
          onClose={() => {
            setFigure(null);
            setFocus(null);
          }}
          onPolity={(slug) => {
            setSelected(slug);
            setFigure(null);
            setFocus(null);
          }}
          onLocate={(at) => locateFigure(shownFigure, at)}
        />
      )}

      {selected && (
        <PolityPanel
          ref={panelRef}
          titleRef={panelTitle}
          sheet={compact}
          topInset={toolbarBottom !== null && !compact ? toolbarBottom + 8 : undefined}
          bottomInset={bottomInset}
          atlas={atlas.slug}
          slug={selected}
          fullHref={`/${atlas.slug}/dynasties/${selected}`}
          year={year}
          name={nameOf(selected)}
          color={POLITY_PALETTE[colorOf(selected)] ?? "var(--at-accent)"}
          {...spanOf(selected)}
          emblem={polities[selected]?.emblem}
          detail={details[selected]}
          panel={panels?.[selected]}
          portraits={
            images
              ? portraitsOf(selected, layerData?.figures ?? [], images, `/${locale}/${atlas.slug}`)
              : undefined
          }
          onPortrait={(id) => {
            const f = records.figures.get(id);
            if (!f || !isFamous(f)) return false;
            openFigure(f);
            locateFigure(f, yearFor(f, year));
            return true;
          }}
          onClose={() => {
            setSelected(null);
            setFocus(null);
          }}
          onYear={onYear}
          onFigure={(slug) => {
            const f = records.figures.get(slug);
            if (f && isFamous(f)) {
              openFigure(f);
              locateFigure(f, yearFor(f, year));
            }
          }}
          onLocate={({ name, year: at, at: position }) => {
            onYear?.(at);
            if (!position) return setFocus(null);
            setFocus({ name, at: position });
            const instance = map.current;
            instance?.flyTo({ center: position, zoom: Math.max(instance.getZoom(), 4.5) });
          }}
        />
      )}
      {overlay && (
        <div
          ref={overlayRef}
          data-testid="timeline-dock"
          style={compact ? undefined : timelineDrag.style}
          data-moved={timelineDrag.moved || undefined}
          // Bureau : à la marge des panneaux déplaçables, sinon la frise saute au chargement. Large
          // comme la frise (80 rem au plus, centrée) : déplaçable aussi de gauche à droite.
          className={`pointer-events-none absolute inset-x-0 z-20 mx-auto max-w-7xl *:pointer-events-auto ${compact ? "bottom-0" : "bottom-2"}`}
        >
          {/* La poignée reste posée sur le bord de la frise, et non au bord de la carte. */}
          <div className="relative">
            {!compact && (
              // Posée sur le haut du cadre de la frise (sous la marge haute de la frise, 0,5 rem).
              <span className="border-line bg-surface/95 absolute start-3 bottom-[calc(100%-0.5rem)] flex items-center gap-1 rounded-t-lg border border-b-0 px-1.5 py-0.5 shadow-xl backdrop-blur">
                <DragHandle drag={timelineDrag} label={t("timelineMove")} testId="timeline-drag" />
                <ResetPlace
                  drag={timelineDrag}
                  label={t("timelineReset")}
                  testId="timeline-reset"
                />
              </span>
            )}
            <div hidden={compact && !timelineOpen} data-testid="timeline-wrap">
              {overlay}
            </div>
            {compact && (
              <MapToolbar
                timeline={timelineOpen}
                layers={layersOpen}
                legend={legendOpen}
                onTimeline={() => setTimelineOpen(!timelineOpen)}
                onLayers={() => {
                  setLayersOpen(!layersOpen);
                  setLegendOpen(false);
                }}
                onLegend={() => {
                  setLegendOpen(!legendOpen);
                  setLayersOpen(false);
                }}
                onSearch={() => window.dispatchEvent(new Event(OPEN_SEARCH))}
              />
            )}
          </div>
        </div>
      )}
      {compact && !timelineOpen && (
        <button
          type="button"
          data-testid="year-pill"
          aria-label={t("toolbar.showTimeline")}
          onClick={() => setTimelineOpen(true)}
          className="border-accent/60 bg-surface/95 text-accent absolute start-1/2 top-3 z-20 min-h-11 -translate-x-1/2 rounded-full border px-4 text-sm font-semibold shadow-xl backdrop-blur rtl:translate-x-1/2"
        >
          {shortYear}
        </button>
      )}
    </section>
  );
}
