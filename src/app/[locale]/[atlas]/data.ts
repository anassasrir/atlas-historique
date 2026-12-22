import { readFileSync } from "node:fs";
import type { PageImage } from "@/components/EntityImage";
import { join } from "node:path";
import type { ContextFeature, Monument, PolityIndex, TerritoryFeature } from "@/lib/dynasty-page";
import type { BattleRecord, CityRecord, FamousData, FigureRecord } from "@/lib/map-layers";
import { centuryOf } from "@/lib/map-style";
import type { PolityDetail } from "@/lib/polity-details";
import type { PolityPanelData } from "@/lib/polity-panel";
import type { Work } from "@/lib/works";

/** Atlas qui ont des pages d'entités (dynasties, personnages) (données publiées dans `public/atlas/<atlas>/`). */
export const ENTITY_ATLASES = [
  "musulman",
  "europeen",
  "ameriques",
  "africain",
  "asiatique",
  "mondial",
  "chretien",
  "bouddhiste",
  "hindou",
  "juif",
] as const;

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
/** Zones reconstituées (décision 0006), quand l'entité n'a pas de forme connue. */
export const zones = (atlas: string) =>
  cached<{ features: TerritoryFeature[] }>(atlas, "zones.json").features;
export const details = (atlas: string, locale: string) =>
  cached<Record<string, PolityDetail>>(atlas, `details.${locale}.json`);
export const panels = (atlas: string, locale: string) =>
  cached<Record<string, PolityPanelData>>(atlas, `panel.${locale}.json`);
const layers = (atlas: string, locale: string) =>
  cached<{
    monuments: Monument[];
    figures: FigureRecord[];
    battles: BattleRecord[];
    cities: CityRecord[];
  }>(atlas, `layers.${locale}.json`);
export const monuments = (atlas: string, locale: string) => layers(atlas, locale).monuments;
export const figures = (atlas: string, locale: string) => layers(atlas, locale).figures;
export const battles = (atlas: string, locale: string) => layers(atlas, locale).battles;
export const cities = (atlas: string, locale: string) => layers(atlas, locale).cities;
export const famous = (atlas: string, locale: string) =>
  cached<FamousData>(atlas, `famous.${locale}.json`);
/** Voisins hors de l'atlas du siècle d'une année (fond de la mini-carte). */
export const neighbours = (atlas: string, year: number) =>
  cached<{ features: ContextFeature[] }>(atlas, `neighbours/${centuryOf(year)}.json`).features;
/** Illustrations des pages d'entités, par slug (`images.json`, sans langue). */
export const images = (atlas: string) => cached<Record<string, PageImage>>(atlas, "images.json");
/** Films, livres et musiques de chaque pays (rubrique « Culture »). */
export const works = (atlas: string, locale: string) =>
  cached<Record<string, Work[]>>(atlas, `works.${locale}.json`);
