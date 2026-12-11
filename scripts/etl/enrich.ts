/**
 * Textes et images des entités : résumés Wikipédia FR/EN/AR (avec la révision lue) et une image
 * par usage, choisie sur Wikidata, avec la licence et l'auteur de Commons.
 *
 * Images retenues selon le type d'entité :
 * - dynastie  : armoiries (P94), à défaut drapeau (P41) → `embleme` ;
 * - souverain : image (P18) → `portrait`, signature (P109, ex. tughra ottomane) → `calligraphie` ;
 * - lieu      : image (P18) → `photo` ;
 * - événement : image (P18) → `illustration` (peinture, gravure) ;
 * - dynastie  : en plus, une illustration choisie par `illustrations.ts` → `illustration`.
 *
 * Décision 0005 : pour les personnes de `overrides.yaml`, les images figuratives (portrait, photo,
 * illustration) sont gardées avec `allowed = false` ; calligraphies et emblèmes restent permis.
 */
import type { Localized, WikipediaLinks } from "../../src/db/schema";
import type { CommonsFile } from "./wikipedia/commons";
import type { Summary } from "./wikipedia/summaries";
import { LANGS, type Lang, type WbEntity } from "./wikidata/entities";
import { bestClaims, wikipediaTitles } from "./wikidata/parse";

export type TargetKind = "polity" | "figure" | "event" | "place";
export type MediaKind = "portrait" | "embleme" | "calligraphie" | "photo" | "illustration";

export interface EntityText {
  wikidataId: string;
  summary: Localized;
  wikipedia: WikipediaLinks;
}

export interface MediaItem {
  wikidataId: string;
  kind: MediaKind;
  url: string;
  author: string | null;
  license: string;
  sourceUrl: string;
  allowed: boolean;
}

export interface Enrichment {
  texts: EntityText[];
  media: MediaItem[];
  /** Fichiers cités sur Wikidata mais absents de Commons ou sans licence lisible. */
  missingFiles: { wikidataId: string; file: string }[];
  /** Bataille → identifiants des belligérants (P710), et noms de ces belligérants. */
  participants?: { events: Record<string, string[]>; names: Record<string, Localized> };
}

const FIGURATIVE: ReadonlySet<MediaKind> = new Set(["portrait", "photo", "illustration"]);

const IMAGE_RULES: Record<TargetKind, { properties: string[]; kind: MediaKind }[]> = {
  polity: [{ properties: ["P94", "P41"], kind: "embleme" }],
  figure: [
    { properties: ["P18"], kind: "portrait" },
    { properties: ["P109"], kind: "calligraphie" },
  ],
  place: [{ properties: ["P18"], kind: "photo" }],
  event: [{ properties: ["P18"], kind: "illustration" }],
};

/** Premier fichier Commons d'une des propriétés, dans l'ordre. */
function firstFile(entity: WbEntity, properties: string[]): string | undefined {
  for (const property of properties)
    for (const claim of bestClaims(entity, property)) {
      const value = claim.mainsnak.datavalue?.value;
      if (typeof value === "string" && value) return value;
    }
  return undefined;
}

/** Fichiers Commons à afficher pour une entité, un par usage. */
export function imageFiles(
  entity: WbEntity,
  kind: TargetKind,
): { file: string; kind: MediaKind }[] {
  return IMAGE_RULES[kind].flatMap((rule) => {
    const file = firstFile(entity, rule.properties);
    return file ? [{ file, kind: rule.kind }] : [];
  });
}

export interface EnrichInput {
  targets: readonly { wikidataId: string; kind: TargetKind }[];
  entities: ReadonlyMap<string, WbEntity>;
  /** Par langue : titre de l'article (Wikidata) → résumé. */
  summaries: Readonly<Record<Lang, ReadonlyMap<string, Summary>>>;
  files: ReadonlyMap<string, CommonsFile>;
  noFigurative: ReadonlySet<string>;
  /** Illustration choisie pour chaque dynastie (identifiant Wikidata → fichier Commons). */
  illustrations?: ReadonlyMap<string, string>;
  /** Belligérants des batailles et sièges (P710), avec leurs noms. */
  participants?: Enrichment["participants"];
}

export function buildEnrichment(input: EnrichInput): Enrichment {
  const texts: EntityText[] = [];
  const media: MediaItem[] = [];
  const missingFiles: Enrichment["missingFiles"] = [];
  for (const { wikidataId, kind } of input.targets) {
    const entity = input.entities.get(wikidataId);
    if (!entity || entity.missing !== undefined) continue;
    const titles = wikipediaTitles(entity);
    const summary: Localized = {};
    const wikipedia: WikipediaLinks = {};
    for (const lang of LANGS) {
      const title = titles[lang];
      const found = title ? input.summaries[lang].get(title) : undefined;
      if (!found) continue;
      summary[lang] = found.extract;
      wikipedia[lang] = { title: found.title, url: found.url, revisionId: found.revisionId };
    }
    texts.push({ wikidataId, summary, wikipedia });
    const illustration = input.illustrations?.get(wikidataId);
    const images = [
      ...imageFiles(entity, kind),
      ...(illustration ? [{ file: illustration, kind: "illustration" as const }] : []),
    ];
    for (const image of images) {
      const file = input.files.get(image.file);
      if (!file) {
        missingFiles.push({ wikidataId, file: image.file });
        continue;
      }
      media.push({
        wikidataId,
        kind: image.kind,
        url: file.url,
        author: file.author,
        license: file.license,
        sourceUrl: file.descriptionUrl,
        allowed: !(input.noFigurative.has(wikidataId) && FIGURATIVE.has(image.kind)),
      });
    }
  }
  return {
    texts,
    media,
    missingFiles,
    ...(input.participants ? { participants: input.participants } : {}),
  };
}
