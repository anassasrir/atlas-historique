/**
 * Panneau latéral des dynasties (étape 3.6b), un fichier par langue
 * (`public/atlas/musulman/panel.<langue>.json`), chargé au premier clic : introduction Wikipédia
 * (CC BY-SA), capitales datées et batailles les plus connues, tirées du graphe Wikidata.
 */
import type { Localized } from "../../../src/db/schema";
import type { Battle, Capital, PanelFigure, PolityPanelData } from "../../../src/lib/polity-panel";
import { fallbacks, firstParagraph, shortSummary, type Locale } from "./details";
import { emblemThumb, shortCredit, type BuiltMedia } from "./export";
import type { FigureLink } from "./figures";

/** Longueur maximale de l'introduction du panneau (caractères). */
export const INTRO_MAX = 600;
/** Nombre de batailles listées par dynastie. */
export const BATTLES_MAX = 8;
/** Personnages listés par dynastie ; les personnages célèbres le sont tous. */
export const FIGURES_MAX = 8;
/** Belligérants nommés sous une bataille. */
export const SIDES_MAX = 3;
/** Largeur de l'illustration (pixels) : une des largeurs standard de Wikimedia (640 est refusé). */
export const IMAGE_WIDTH = 500;

/** Belligérants des batailles (P710) et leurs noms, lus par fetch-wikipedia. */
export interface PanelParticipants {
  events: Record<string, string[]>;
  names: Record<string, Localized>;
}

type PanelMedia = BuiltMedia & { sourceUrl: string };

interface PanelPolity {
  wikidataId: string;
  slug: string;
}

interface PanelText {
  wikidataId: string;
  summary: Localized;
}

interface PanelGraph {
  entities: {
    wikidataId: string;
    kind: string;
    name: Localized;
    altNames?: string[];
    location?: [number, number] | null;
    slug?: string;
    subtype?: string;
    startYear?: number | null;
    endYear?: number | null;
    roles?: Localized[];
    notability?: number;
    famous?: string;
  }[];
  relations: {
    subject: string;
    predicate: string;
    object: string;
    startYear: number | null;
    endYear: number | null;
  }[];
}

/** Deux décimales (1 km environ) : assez pour centrer la carte. */
const round = (n: number | undefined) => (n === undefined ? null : Math.round(n * 100) / 100);

/**
 * Introduction : premier paragraphe, sans parenthèses, en phrases entières jusqu'à `max`
 * caractères ; une première phrase trop longue est coupée sur une fin de mot, une dernière phrase
 * qui annonce une liste (« : ») est retirée.
 */
export function intro(text: string, max = INTRO_MAX): string {
  const flat = firstParagraph(text);
  const all = flat.match(/[^.!?؟]+[.!?؟]+(?=\s|$)|[^.!?؟]+$/g) ?? [flat];
  // « Selon les historiens, … : » annonce une liste absente du paragraphe : phrase retirée.
  const sentences = all.length > 1 && /[:：]\s*$/.test(all.at(-1)!) ? all.slice(0, -1) : all;
  let out = "";
  for (const sentence of sentences) {
    const next = out ? `${out} ${sentence.trim()}` : sentence.trim();
    if (next.length > max) break;
    out = next;
  }
  return out || shortSummary(flat, max);
}

/** Panneau de chaque dynastie dans une langue, avec repli sur une autre langue pour les noms. */
export function mapPanel(
  polities: readonly PanelPolity[],
  texts: readonly PanelText[],
  graph: PanelGraph,
  locale: Locale,
  media: readonly PanelMedia[] = [],
  participants: PanelParticipants = { events: {}, names: {} },
  figureLinks: ReadonlyMap<string, FigureLink> = new Map(),
): Record<string, PolityPanelData> {
  const imageOf = new Map(
    media.filter((m) => m.kind === "illustration" && m.allowed).map((m) => [m.wikidataId, m]),
  );
  const localName = (name: Localized | undefined) =>
    name &&
    fallbacks(locale)
      .map((l) => name[l])
      .find((n) => n);
  const textOf = new Map(texts.map((t) => [t.wikidataId, t]));
  const entityOf = new Map(graph.entities.map((e) => [e.wikidataId, e]));
  const label = (id: string) => {
    const name = entityOf.get(id)?.name;
    return name
      ? fallbacks(locale)
          .map((l) => name[l])
          .find((n) => n)
      : undefined;
  };
  const capitalize = (name: string) => name.charAt(0).toLocaleUpperCase(locale) + name.slice(1);
  // Notoriété d'un événement : langues où il a un nom, puis nombre de noms alternatifs.
  const fame = (id: string) => {
    const e = entityOf.get(id);
    return e ? Object.values(e.name).filter(Boolean).length * 100 + (e.altNames?.length ?? 0) : 0;
  };

  const capitalsOf = new Map<string, Capital[]>();
  const battlesOf = new Map<string, { id: string; year: number }[]>();
  const placeOf = new Map<string, string>();
  for (const r of graph.relations) {
    if (r.predicate === "located_in") {
      if (!placeOf.has(r.subject)) placeOf.set(r.subject, r.object);
    } else if (r.predicate === "capital_of") {
      const name = label(r.subject);
      if (!name) continue;
      const list = capitalsOf.get(r.object) ?? [];
      if (!list.some(([n]) => n === name)) list.push([name, r.startYear, r.endYear]);
      capitalsOf.set(r.object, list);
    } else if (r.predicate === "participant") {
      const event = entityOf.get(r.object);
      const year = r.startYear ?? null;
      if (event?.kind !== "event" || year === null || !label(r.object)) continue;
      const list = battlesOf.get(r.subject) ?? [];
      if (!list.some((b) => b.id === r.object)) list.push({ id: r.object, year });
      battlesOf.set(r.subject, list);
    }
  }

  // Personnages : par dynastie liée, les plus connus d'abord.
  const figuresOf = new Map<string, (typeof graph.entities)[number][]>();
  for (const e of graph.entities) {
    const link = figureLinks.get(e.wikidataId);
    if (e.subtype !== "personnage" || !link?.slug || !localName(e.name)) continue;
    figuresOf.set(link.slug, [...(figuresOf.get(link.slug) ?? []), e]);
  }

  const out: Record<string, PolityPanelData> = {};
  for (const p of polities) {
    const text = textOf.get(p.wikidataId);
    const lang = fallbacks(locale).find((l) => text?.summary[l]);
    const capitals = (capitalsOf.get(p.wikidataId) ?? []).sort(
      (a, b) => (a[1] ?? -Infinity) - (b[1] ?? -Infinity),
    );
    const all = battlesOf.get(p.wikidataId) ?? [];
    const battles: Battle[] = [...all]
      .sort((a, b) => fame(b.id) - fame(a.id) || a.year - b.year)
      .slice(0, BATTLES_MAX)
      .sort((a, b) => a.year - b.year)
      .map(({ id, year }) => {
        // Sans coordonnées propres, la bataille est placée à son lieu.
        const place = placeOf.get(id);
        const at = entityOf.get(id)?.location ?? (place ? entityOf.get(place)?.location : null);
        // Belligérants (sans camp : Wikidata ne les sépare pas), à défaut le lieu.
        const sides = (participants.events[id] ?? [])
          .map((s) => localName(participants.names[s]) ?? label(s))
          .filter((n): n is string => !!n)
          .map(capitalize);
        const detail =
          sides.length > 1
            ? sides.slice(0, SIDES_MAX).join(" · ") + (sides.length > SIDES_MAX ? " …" : "")
            : place
              ? (label(place) ?? null)
              : null;
        return [capitalize(label(id)!), year, round(at?.[0]), round(at?.[1]), detail];
      });
    const people = figuresOf.get(p.slug) ?? [];
    const figures: PanelFigure[] = [...people]
      .sort(
        (a, b) =>
          (b.notability ?? 0) - (a.notability ?? 0) || a.wikidataId.localeCompare(b.wikidataId),
      )
      .filter((e, rank) => !!e.famous || rank < FIGURES_MAX)
      .map((e) => {
        const roles = (e.roles ?? []).map(localName).filter((r): r is string => !!r);
        return [
          capitalize(localName(e.name)!),
          e.startYear ?? null,
          e.endYear ?? null,
          roles.length > 0 ? roles.join(", ") : null,
          round(e.location?.[0]),
          round(e.location?.[1]),
          // Personnage célèbre : sa fiche s'ouvre depuis la liste.
          ...(e.famous && e.slug ? [e.slug, e.famous] : []),
        ] as PanelFigure;
      });
    out[p.slug] = {
      ...(lang && text ? { intro: intro(text.summary[lang]!) } : {}),
      capitals,
      battles,
      battleCount: all.length,
      ...(figures.length > 0 ? { figures, figureCount: people.length } : {}),
      ...(imageOf.has(p.wikidataId)
        ? {
            image: {
              src: emblemThumb(imageOf.get(p.wikidataId)!.url, IMAGE_WIDTH),
              author: shortCredit(imageOf.get(p.wikidataId)!.author),
              license: imageOf.get(p.wikidataId)!.license,
              page: imageOf.get(p.wikidataId)!.sourceUrl,
            },
          }
        : {}),
    };
  }
  return out;
}
