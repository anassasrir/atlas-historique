/**
 * Formes au-delà de la date de fin retenue pour la dynastie (AV-3-009) : Cliopatria prolonge parfois
 * une dynastie après sa fin (califat fatimide jusqu'en 1176 au lieu de 1171). Couper laisserait un
 * trou de quelques années (le successeur commence souvent plus tard dans Cliopatria) : la forme est
 * gardée, mais signalée (`beyondEnd`) pour être atténuée sur la carte, avec une mention au survol.
 *
 * - une forme à cheval sur la date de fin est coupée en deux : avant (normale) et après (signalée) ;
 * - une forme qui commence après est signalée, sauf pour les dynasties de
 *   data/curated/late-phases.csv, dont une phase tardive est reconnue (royaume Dendi du Songhaï,
 *   Almoravides des Banu Ghaniya…).
 *
 * Chaque dynastie concernée est rendue (`BeyondEnd`) pour le rapport de contrôle et les dates
 * disputées.
 */
import { parseCsv } from "../lib/csv";
import type { Territory } from "./cliopatria";

export interface BeyondEnd {
  slug: string;
  /** Date de fin retenue pour la dynastie. */
  end: number;
  /** Fin des formes dans la source. */
  sourceEnd: number;
  /** Formes signalées (parties après la date de fin). */
  flagged: number;
}

/** Slugs des dynasties à phase tardive (colonnes slug,note) ; refuse un slug hors de la liste. */
export function readLatePhases(text: string, slugs: ReadonlySet<string>): Set<string> {
  const out = new Set<string>();
  for (const row of parseCsv(text)) {
    const slug = row.slug?.trim();
    if (!slug) throw new Error("late-phases.csv : ligne sans slug");
    if (!slugs.has(slug)) throw new Error(`late-phases.csv : slug inconnu ${slug}`);
    if (!row.note?.trim()) throw new Error(`late-phases.csv : ${slug} sans note`);
    out.add(slug);
  }
  return out;
}

export function markBeyondEnd(
  territories: readonly Territory[],
  ends: ReadonlyMap<string, number | null>,
  latePhases: ReadonlySet<string>,
): { territories: Territory[]; beyond: BeyondEnd[] } {
  const out: Territory[] = [];
  const beyond = new Map<string, BeyondEnd>();
  for (const t of territories) {
    const { slug, from, to } = t.properties;
    const end = ends.get(slug);
    if (end === null || end === undefined || to <= end || (from > end && latePhases.has(slug))) {
      out.push(t);
      continue;
    }
    const entry = beyond.get(slug) ?? { slug, end, sourceEnd: to, flagged: 0 };
    entry.sourceEnd = Math.max(entry.sourceEnd, to);
    entry.flagged += 1;
    beyond.set(slug, entry);
    if (from <= end) out.push({ ...t, properties: { ...t.properties, to: end } });
    out.push({
      ...t,
      properties: { ...t.properties, from: Math.max(from, end + 1), beyondEnd: end },
    });
  }
  return {
    territories: out,
    beyond: [...beyond.values()].sort((a, b) => a.slug.localeCompare(b.slug)),
  };
}
