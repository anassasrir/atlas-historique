import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { ContextFeature, Monument, PolityIndex, TerritoryFeature } from "@/lib/dynasty-page";
import { centuryOf } from "@/lib/map-style";
import type { PolityDetail } from "@/lib/polity-details";
import type { PolityPanelData } from "@/lib/polity-panel";

/** Atlas qui a des pages de dynastie (données publiées dans `public/atlas/<atlas>/`). */
export const DYNASTY_ATLASES = ["musulman"] as const;

/** Fichier publié de la carte, lu au build : les pages sont statiques. */
const atlasFile = <T>(atlas: string, name: string): T =>
  JSON.parse(readFileSync(join(process.cwd(), "public", "atlas", atlas, name), "utf8")) as T;

const cache = new Map<string, unknown>();
const cached = <T>(atlas: string, name: string): T => {
  const key = `${atlas}/${name}`;
  if (!cache.has(key)) cache.set(key, atlasFile<T>(atlas, name));
  return cache.get(key) as T;
};

export const polities = (atlas: string) => cached<PolityIndex>(atlas, "polities.json");
export const territories = (atlas: string) =>
  cached<{ features: TerritoryFeature[] }>(atlas, "territories.json").features;
export const details = (atlas: string, locale: string) =>
  cached<Record<string, PolityDetail>>(atlas, `details.${locale}.json`);
export const panels = (atlas: string, locale: string) =>
  cached<Record<string, PolityPanelData>>(atlas, `panel.${locale}.json`);
export const monuments = (atlas: string, locale: string) =>
  cached<{ monuments: Monument[] }>(atlas, `layers.${locale}.json`).monuments;
/** Voisins hors de l'atlas du siècle d'une année (fond de la mini-carte). */
export const neighbours = (atlas: string, year: number) =>
  cached<{ features: ContextFeature[] }>(atlas, `neighbours/${centuryOf(year)}.json`).features;
