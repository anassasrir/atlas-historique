"use client";

import { useCallback, useEffect, useState } from "react";
import type { Atlas } from "@/atlases/config";
import { AtlasMap } from "@/components/AtlasMap";
import { PeriodNotice } from "@/components/PeriodNotice";
import { Timeline } from "@/components/Timeline";
import type { LayerKey, View } from "@/lib/map-layers";

/**
 * Carte et frise d'un atlas, reliées par l'année choisie. L'année vit dans le navigateur ;
 * l'adresse (`?annee=`, et par la carte `?calques=`, `?z=&c=`) est mise à jour sans navigation,
 * donc sans appel serveur, et reste partageable. Le sélecteur de langue la reprend (useSearchParams suit `history.replaceState`).
 */
export function AtlasExplorer({
  atlas,
  initialYear,
  max,
  initialLayers,
  initialView,
  requestedYear,
}: {
  atlas: Atlas;
  initialYear: number;
  /** Année de l'adresse hors de la période de l'atlas, ramenée à `initialYear` (ticket 89). */
  requestedYear?: number;
  max: number;
  /** Calques et cadrage lus dans l'adresse (`?calques=`, `?z=&c=`). */
  initialLayers?: readonly LayerKey[];
  initialView?: View | null;
}) {
  const [year, setYear] = useState(initialYear);
  const onYear = useCallback((value: number) => setYear(value), []);

  // Adresse à jour, regroupée pendant un glissement ou une lecture.
  useEffect(() => {
    const timer = setTimeout(() => {
      const url = new URL(window.location.href);
      if (url.searchParams.get("annee") === String(year)) return;
      url.searchParams.set("annee", String(year));
      // État `null` : Next.js ne prend pas l'appel pour l'un des siens et met à jour useSearchParams.
      window.history.replaceState(null, "", url);
    }, 250);
    return () => clearTimeout(timer);
  }, [year]);

  return (
    <>
      {/* Frise posée sur la carte, en bas, comme la maquette 02. */}
      <AtlasMap
        atlas={atlas}
        year={year}
        onYear={onYear}
        initialLayers={initialLayers}
        initialView={initialView}
        overlay={
          <>
            {requestedYear !== undefined && (
              <PeriodNotice atlas={atlas.slug} requested={requestedYear} shown={initialYear} />
            )}
            <Timeline atlas={atlas} year={year} max={max} onYear={onYear} />
          </>
        }
      />
    </>
  );
}
