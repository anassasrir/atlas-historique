/**
 * Formes dérivées (`data/curated/derived-shapes.csv`) : une forme reprise d'une autre entrée de
 * l'atlas à une année donnée (`saadiens@1595`), diminuée au besoin d'autres formes, appliquée à une
 * dynastie sur une période. Sert quand Cliopatria date mal une conquête : le Niger saadien n'y
 * dure que de 1595 à 1599, alors que Tombouctou est prise en 1591 et gouvernée par des pachas
 * envoyés de Marrakech jusque vers 1618 (AV-3-027).
 *
 * `replace` : les formes de la dynastie sur la période sont retirées (coupées à ses bornes) ;
 * sinon la forme dérivée s'ajoute à elles. Sans forme (`shape` vide, `replace` obligatoire) : la
 * ligne retire seulement les formes de la période, quand Cliopatria prolonge une dynastie dont le
 * territoire est déjà tenu par une autre (califat fatimide au Hedjaz après 1171).
 */
import { parseCsv } from "../lib/csv";
import type { Territory } from "./cliopatria";

/** Forme d'une entrée de l'atlas à une année : `saadiens@1595`. */
export interface ShapeRef {
  slug: string;
  year: number;
}

export interface DerivedShape {
  slug: string;
  from: number;
  to: number;
  /** `null` : retrait seul des formes de la période. */
  shape: ShapeRef | null;
  minus: ShapeRef[];
  /**
   * Rectangles retirés (`box(ouest sud est nord)` dans `minus`), en degrés : découpe approchée quand
   * aucune forme sourcée ne borne la perte (Maghreb perdu par les Omeyyades en 742, AV-3-037).
   */
  boxes: [number, number, number, number][];
  replace: boolean;
  source: string;
}

/** Lit `slug@année` ; vérifie le slug. */
export function readRef(cell: string, slugs: ReadonlySet<string>, where: string): ShapeRef {
  const [, slug, year] = /^([a-z0-9-]+)@(-?\d+)$/.exec(cell.trim()) ?? [];
  if (!slug || !year) throw new Error(`${where} : forme « ${cell} » (attendu slug@année)`);
  if (!slugs.has(slug)) throw new Error(`${where} : slug « ${slug} » inconnu`);
  return { slug, year: Number(year) };
}

const cells = (value: string | undefined) =>
  (value ?? "")
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);

/** Lit `box(ouest sud est nord)` ; vérifie l'ordre et les bornes. */
export function readBox(cell: string, where: string): [number, number, number, number] {
  const values = /^box\(([^)]*)\)$/.exec(cell)?.[1]?.trim().split(/\s+/).map(Number) ?? [];
  const [w, s, e, n] = values;
  if (
    values.length !== 4 ||
    values.some((v) => !Number.isFinite(v)) ||
    !(w! < e! && s! < n!) ||
    Math.abs(s!) > 90 ||
    Math.abs(n!) > 90
  )
    throw new Error(`${where} : rectangle « ${cell} » (attendu box(ouest sud est nord))`);
  return [w!, s!, e!, n!];
}

/** Rectangle en polygone GeoJSON, pour la découpe. */
export function boxPolygon([w, s, e, n]: [number, number, number, number]) {
  return {
    type: "Polygon" as const,
    coordinates: [
      [
        [w, s],
        [e, s],
        [e, n],
        [w, n],
        [w, s],
      ],
    ],
  };
}

/** Lit `derived-shapes.csv` ; vérifie dynastie, années, formes, remplacement, source et note. */
export function readDerivedShapes(
  text: string,
  slugs: ReadonlySet<string>,
  sources: ReadonlySet<string>,
): DerivedShape[] {
  return parseCsv(text).map((row, i) => {
    const where = `derived-shapes.csv, ligne ${i + 2}`;
    const slug = row.slug?.trim() ?? "";
    if (!slugs.has(slug)) throw new Error(`${where} : slug « ${slug} » absent de polities.csv`);
    const from = Number(row.from);
    const to = Number(row.to);
    if (!Number.isInteger(from) || !Number.isInteger(to) || from > to)
      throw new Error(`${where} : années ${row.from}-${row.to}`);
    const replace = row.replace?.trim();
    if (replace !== "oui" && replace !== "non")
      throw new Error(`${where} : replace « ${row.replace} » (oui ou non)`);
    const source = row.source?.trim() ?? "";
    if (!sources.has(source)) throw new Error(`${where} : source « ${source} » inconnue`);
    if (!row.note?.trim()) throw new Error(`${where} : note manquante`);
    const empty = !row.shape?.trim();
    if (empty && replace !== "oui")
      throw new Error(`${where} : sans forme, replace doit valoir oui (retrait des formes)`);
    return {
      slug,
      from,
      to,
      shape: empty ? null : readRef(row.shape ?? "", slugs, where),
      minus: cells(row.minus)
        .filter((s) => !s.startsWith("box("))
        .map((s) => readRef(s, slugs, where)),
      boxes: cells(row.minus)
        .filter((s) => s.startsWith("box("))
        .map((s) => readBox(s, where)),
      replace: replace === "oui",
      source,
    };
  });
}

/**
 * Applique une forme dérivée, géométrie déjà calculée : retire au besoin les formes de la dynastie
 * sur la période (en gardant leurs années hors période), puis ajoute la forme dérivée (aucune pour
 * un retrait seul, `geometry` nul).
 */
export function applyDerived(
  territories: readonly Territory[],
  d: DerivedShape,
  geometry: Territory["geometry"] | null,
): Territory[] {
  const kept = d.replace
    ? territories.flatMap((t) => {
        const p = t.properties;
        if (p.slug !== d.slug || p.to < d.from || p.from > d.to) return [t];
        const pieces: Territory[] = [];
        if (p.from < d.from) pieces.push({ ...t, properties: { ...p, to: d.from - 1 } });
        if (p.to > d.to) pieces.push({ ...t, properties: { ...p, from: d.to + 1 } });
        return pieces;
      })
    : [...territories];
  if (!d.shape || !geometry) return kept;
  const minus = [
    ...d.minus.map((m) => `${m.slug}@${m.year}`),
    ...d.boxes.map((b) => `box(${b.join(" ")})`),
  ].join(", ");
  return [
    ...kept,
    {
      type: "Feature",
      properties: {
        slug: d.slug,
        from: d.from,
        to: d.to,
        control: "direct",
        overlord: null,
        overlordName: null,
        ref: `derived-shapes.csv : ${d.shape.slug}@${d.shape.year}${minus ? ` sans ${minus}` : ""}`,
      },
      geometry,
    },
  ];
}
