"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import type { GeoJSONSource, Map as MapLibreMap } from "maplibre-gl";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Atlas } from "@/atlases/config";
import {
  POLITY_PALETTE,
  TERRITORY_LAYERS,
  mapStyle,
  visiblePolities,
  yearFilter,
  type TerritoryProps,
} from "@/lib/map-style";
import { THEMES } from "@/theme/themes";

type Territories = { type: "FeatureCollection"; features: { properties: TerritoryProps }[] };
type PolityIndex = Record<string, { name: Partial<Record<"fr" | "en" | "ar", string>> }>;

/**
 * Carte d'un atlas (v0.3.0) : fond Natural Earth et territoires de l'année, filtrés dans le
 * navigateur. Les données sont chargées une fois ; changer d'année ne fait aucun appel réseau.
 */
export function AtlasMap({ atlas, year }: { atlas: Atlas; year: number }) {
  const t = useTranslations("map");
  const locale = useLocale() as "fr" | "en" | "ar";
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<MapLibreMap | null>(null);
  const [territories, setTerritories] = useState<Territories | null>(null);
  const [polities, setPolities] = useState<PolityIndex>({});
  const [ready, setReady] = useState(false);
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

  // Changement d'année : simple filtre, sans réseau.
  useEffect(() => {
    const instance = map.current;
    if (!instance?.isStyleLoaded()) return;
    for (const id of TERRITORY_LAYERS) instance.setFilter(id, yearFilter(year));
  }, [year, ready]);

  const shown = useMemo(
    () => (territories ? visiblePolities(territories.features, year) : []),
    [territories, year],
  );
  const colorOf = (slug: string) =>
    territories?.features.find((f) => f.properties.slug === slug)?.properties.color ?? 0;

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
      <div className="border-line bg-bg/85 absolute start-3 top-3 max-h-[60%] max-w-64 overflow-auto rounded-md border p-3 text-sm backdrop-blur">
        <h2 className="text-accent font-heading mb-2">{t("legend", { year })}</h2>
        {shown.length === 0 ? (
          <p className="text-muted">{territories ? t("empty") : t("loading")}</p>
        ) : (
          <ul data-testid="map-legend" className="space-y-1">
            {shown.map((slug) => (
              <li key={slug} data-slug={slug} className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="inline-block size-3 shrink-0 rounded-sm"
                  style={{ backgroundColor: POLITY_PALETTE[colorOf(slug)] }}
                />
                <span>{polities[slug]?.name[locale] ?? polities[slug]?.name.en ?? slug}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
