/**
 * Contrôle de qualité du pipeline : ce qui manque ou diverge dans les données construites
 * (data/build/), et les dates disputées à charger dans `disputes`.
 *
 * Un manque est « bloquant » quand il touche une dynastie témoin (plan, étape 0) : pas de forme
 * ou pas de souverain. Le reste est signalé pour être complété à la source (Wikidata, Wikipédia).
 */
import type { Localized } from "../../src/db/schema";
import type { Enrichment } from "./enrich";
import type { BeyondEnd } from "./geo/beyond-end";
import type { TerritoryProperties } from "./geo/cliopatria";
import type { Graph } from "./graph";
import type { DateField } from "./overrides";
import type { Polity } from "./polities";

/** Dynasties témoins du plan (étape 0) : elles doivent avoir des formes et des souverains. */
export const WITNESSES = [
  "rashidun",
  "omeyyades",
  "abbassides",
  "aghlabides",
  "idrissides",
  "fatimides",
  "almoravides",
  "almohades",
  "seldjoukides",
  "ayyoubides",
  "mamelouks",
  "merinides",
  "nasrides",
  "ottomans",
  "safavides",
  "moghols",
  "sultanat-de-delhi",
  "empire-du-mali",
  "songhai",
  "saadiens",
  "alaouites",
] as const;

/**
 * Entrées dessinées par d'autres : leur forme Cliopatria est retirée (slug « - » dans
 * geo-mapping.csv) au profit des dynasties qui la composent (AV-3-001).
 */
export const DRAWN_BY: Readonly<Record<string, readonly string[]>> = {
  "sultanat-de-delhi": [
    "mamelouks-de-delhi",
    "khaljis",
    "tughluqides",
    "sayyides-de-delhi",
    "lodis",
  ],
};

/** Écart (en années) entre les dates de Wikidata et celles des formes qui fait une dispute. */
export const SHAPE_GAP = 25;
/** Trou minimal (en années) entre deux formes d'une même dynastie pour être signalé. */
export const TIMELINE_GAP = 10;

export interface DisputeRecord {
  wikidataId: string;
  /** Slug de la dynastie (lecture du rapport). */
  slug: string;
  field: DateField;
  /** Valeurs divergentes, chacune avec le slug de sa source (sources.yaml). */
  variants: { value: string; source: string }[];
  note: Localized;
}

/**
 * Dates divergentes d'une dynastie : correction éditoriale, Wikidata, formes Cliopatria. Pour la
 * fin, les formes signalées au-delà de la date retenue comptent aussi (`beyond`, AV-3-009).
 */
export function buildDisputes(
  polities: readonly Polity[],
  territories: readonly TerritoryProperties[],
  beyond: readonly BeyondEnd[] = [],
): DisputeRecord[] {
  const sourceEnds = new Map(beyond.map((c) => [c.slug, c.sourceEnd]));
  const disputes: DisputeRecord[] = [];
  for (const polity of polities) {
    const shapes = territories.filter((t) => t.slug === polity.slug);
    for (const field of ["start_year", "end_year"] as const) {
      const start = field === "start_year";
      const variants = new Map<string, { value: string; source: string }>();
      const add = (value: number | null | undefined, source: string) => {
        if (value === null || value === undefined) return;
        const key = `${value}|${source}`;
        if (!variants.has(key)) variants.set(key, { value: String(value), source });
      };
      const notes: string[] = [];
      const override = polity.overrides?.find((o) => o.field === field);
      if (override) {
        add(override.value, override.source);
        add(override.wikidataValue, "wikidata");
        if (override.note) notes.push(override.note);
      } else add(start ? polity.startYear : polity.endYear, "wikidata");
      for (const year of start ? polity.variants.startYears : polity.variants.endYears)
        add(year, "wikidata");
      const retained = start ? polity.startYear : polity.endYear;
      if (shapes.length > 0 && retained !== null) {
        const shapeYear = start
          ? Math.min(...shapes.map((s) => s.from))
          : Math.max(...shapes.map((s) => s.to), sourceEnds.get(polity.slug) ?? -Infinity);
        if (Math.abs(shapeYear - retained) > SHAPE_GAP) {
          add(shapeYear, "cliopatria");
          notes.push(
            `Les formes de Cliopatria ${start ? "commencent" : "finissent"} en ${shapeYear}.`,
          );
        }
      }
      const distinct = new Set([...variants.values()].map((v) => v.value));
      if (distinct.size > 1)
        disputes.push({
          wikidataId: polity.wikidataId,
          slug: polity.slug,
          field,
          variants: [...variants.values()],
          note: notes.length > 0 ? { fr: notes.join(" ") } : {},
        });
    }
  }
  return disputes;
}

/** Périodes sans forme entre deux formes d'une dynastie (dans ses dates). */
export function timelineGaps(
  shapes: readonly Pick<TerritoryProperties, "from" | "to">[],
): { from: number; to: number }[] {
  const sorted = [...shapes].sort((a, b) => a.from - b.from);
  const gaps: { from: number; to: number }[] = [];
  let covered = sorted[0]?.to ?? 0;
  for (const shape of sorted.slice(1)) {
    if (shape.from - covered > TIMELINE_GAP) gaps.push({ from: covered + 1, to: shape.from - 1 });
    covered = Math.max(covered, shape.to);
  }
  return gaps;
}

export interface PolityCheck {
  slug: string;
  witness: boolean;
  shapes: number;
  rulers: number;
  summaries: { fr: boolean; en: boolean; ar: boolean };
  gaps: { from: number; to: number }[];
}

export interface CheckReport {
  polities: PolityCheck[];
  blocking: string[];
  disputes: DisputeRecord[];
  /** Dynasties aux formes prolongées après la date de fin retenue (AV-3-009). */
  beyond: BeyondEnd[];
  counts: Record<"figure" | "event" | "place", number>;
  missingNames: Record<"fr" | "ar", Record<"figure" | "event" | "place", number>>;
  missingSummaries: Record<"fr" | "en" | "ar" | "all", number>;
  withoutLocation: { wikidataId: string; name: string; kind: "event" | "place" }[];
  missingFiles: Enrichment["missingFiles"];
}

export function runCheck(input: {
  polities: readonly Polity[];
  graph: Graph;
  territories: readonly TerritoryProperties[];
  enrichment: Enrichment;
  beyond?: readonly BeyondEnd[];
}): CheckReport {
  const { polities, graph, territories, enrichment, beyond = [] } = input;
  const rulers = new Map<string, Set<string>>();
  for (const r of graph.relations)
    if (r.predicate === "rules")
      rulers.set(r.object, (rulers.get(r.object) ?? new Set()).add(r.subject));
  const texts = new Map(enrichment.texts.map((t) => [t.wikidataId, t.summary]));
  const witnesses = new Set<string>(WITNESSES);

  const checks = polities.map((p): PolityCheck => {
    const drawers = new Set([p.slug, ...(DRAWN_BY[p.slug] ?? [])]);
    const shapes = territories.filter((t) => drawers.has(t.slug));
    const summary = texts.get(p.wikidataId) ?? {};
    return {
      slug: p.slug,
      witness: witnesses.has(p.slug),
      shapes: shapes.length,
      rulers: rulers.get(p.wikidataId)?.size ?? 0,
      summaries: { fr: !!summary.fr, en: !!summary.en, ar: !!summary.ar },
      gaps: timelineGaps(shapes),
    };
  });
  const blocking = [
    ...[...witnesses]
      .filter((slug) => !polities.some((p) => p.slug === slug))
      .map((slug) => `${slug} : dynastie témoin absente de polities.csv`),
    ...checks
      .filter((c) => c.witness)
      .flatMap((c) => [
        ...(c.shapes === 0 ? [`${c.slug} : aucune forme`] : []),
        ...(c.rulers === 0 ? [`${c.slug} : aucun souverain`] : []),
      ]),
  ];

  const kinds = ["figure", "event", "place"] as const;
  const count = (filter: (e: Graph["entities"][number]) => boolean) =>
    Object.fromEntries(
      kinds.map((k) => [k, graph.entities.filter((e) => e.kind === k && filter(e)).length]),
    ) as Record<(typeof kinds)[number], number>;
  const summaries = enrichment.texts.map((t) => t.summary);

  return {
    polities: checks,
    blocking,
    disputes: buildDisputes(polities, territories, beyond),
    beyond: [...beyond],
    counts: count(() => true),
    missingNames: { fr: count((e) => !e.name.fr), ar: count((e) => !e.name.ar) },
    missingSummaries: {
      fr: summaries.filter((s) => !s.fr).length,
      en: summaries.filter((s) => !s.en).length,
      ar: summaries.filter((s) => !s.ar).length,
      all: summaries.filter((s) => !s.fr && !s.en && !s.ar).length,
    },
    withoutLocation: graph.entities
      .filter((e) => e.kind !== "figure" && !e.location)
      .map((e) => ({
        wikidataId: e.wikidataId,
        name: e.name.fr ?? e.name.en ?? e.wikidataId,
        kind: e.kind as "event" | "place",
      })),
    missingFiles: enrichment.missingFiles,
  };
}

const yes = (value: boolean) => (value ? "oui" : "**non**");
const wd = (id: string) => `[${id}](https://www.wikidata.org/wiki/${id})`;

/** Rapport lisible, versionné dans docs/a-verifier/ (base des futures issues communautaires). */
export function renderReport(report: CheckReport): string {
  const lines: string[] = [
    "# Contrôle automatique des données",
    "",
    "Rapport produit par `pnpm etl:check` à partir de `data/build/`. Ne pas modifier à la main :",
    "le relancer après le pipeline. Les cas relus à la main sont dans les fichiers `etape-N.md`.",
    "",
    "## Bilan",
    "",
    `- Manques bloquants (dynasties témoins) : ${report.blocking.length === 0 ? "aucun" : report.blocking.length}`,
    `- Dynasties : ${report.polities.length}, souverains : ${report.counts.figure}, batailles et sièges : ${report.counts.event}, lieux : ${report.counts.place}`,
    `- Dates disputées : ${report.disputes.length}`,
    `- Dynasties aux formes prolongées après leur date de fin : ${report.beyond.length}`,
    `- Sans résumé Wikipédia : ${report.missingSummaries.all} entités (FR ${report.missingSummaries.fr}, EN ${report.missingSummaries.en}, AR ${report.missingSummaries.ar})`,
    `- Sans nom français : ${report.missingNames.fr.figure} souverains, ${report.missingNames.fr.event} batailles, ${report.missingNames.fr.place} lieux`,
    `- Sans nom arabe : ${report.missingNames.ar.figure} souverains, ${report.missingNames.ar.event} batailles, ${report.missingNames.ar.place} lieux`,
    `- Sans position : ${report.withoutLocation.length} batailles et lieux`,
    `- Images introuvables sur Commons : ${report.missingFiles.length}`,
    "",
  ];
  if (report.blocking.length > 0)
    lines.push("## Manques bloquants", "", ...report.blocking.map((b) => `- ${b}`), "");

  lines.push(
    "## Dynasties",
    "",
    "| Dynastie | Témoin | Formes | Souverains | Résumé FR | EN | AR | Périodes sans forme |",
    "| --- | --- | --- | --- | --- | --- | --- | --- |",
    ...report.polities.map(
      (p) =>
        `| ${p.slug} | ${p.witness ? "oui" : ""} | ${p.shapes || "**0**"} | ${p.rulers || "**0**"} | ${yes(p.summaries.fr)} | ${yes(p.summaries.en)} | ${yes(p.summaries.ar)} | ${p.gaps.map((g) => `${g.from}-${g.to}`).join(", ")} |`,
    ),
    "",
    "## Dates disputées",
    "",
    "Chargées dans la table `disputes` ; la fiche de la dynastie affichera les variantes et leurs sources.",
    "",
    "| Dynastie | Champ | Variantes | Note |",
    "| --- | --- | --- | --- |",
    ...report.disputes.map(
      (d) =>
        `| ${d.slug} (${wd(d.wikidataId)}) | ${d.field} | ${d.variants.map((v) => `${v.value} (${v.source})`).join(", ")} | ${d.note.fr ?? ""} |`,
    ),
    "",
    "## Formes prolongées après la date de fin",
    "",
    "Formes de Cliopatria qui dépassent la date de fin retenue (AV-3-009) : gardées pour ne pas laisser de trou, mais atténuées sur la carte avec une mention au survol (sauf phases tardives de `data/curated/late-phases.csv`). Un écart de plus de " +
      SHAPE_GAP +
      " ans figure aussi dans les dates disputées.",
    "",
    "| Dynastie | Fin retenue | Fin des formes | Formes signalées |",
    "| --- | --- | --- | --- |",
    ...report.beyond.map((c) => `| ${c.slug} | ${c.end} | ${c.sourceEnd} | ${c.flagged} |`),
    "",
    "## Batailles et lieux sans position",
    "",
    ...report.withoutLocation.map(
      (e) => `- ${wd(e.wikidataId)} ${e.name} (${e.kind === "event" ? "bataille" : "lieu"})`,
    ),
    "",
    "## Images introuvables sur Commons",
    "",
    ...report.missingFiles.map((m) => `- ${wd(m.wikidataId)} : « ${m.file} »`),
    "",
  );
  return lines.join("\n");
}
