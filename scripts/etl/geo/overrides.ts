/**
 * Formes dessinées à la main (data/curated/geo-overrides/*.geojson), ajoutées à celles de Cliopatria.
 * Exemples : le Sahara occidental, rattaché au Maroc depuis 1979, le Territoire palestinien occupé
 * depuis 1967 (décision 0005), avec une note affichée au survol.
 */
import type { Control, Territory } from "./cliopatria";

const CONTROLS: readonly Control[] = ["direct", "vassal", "nominal", "occupe"];

/** Lit un fichier de formes manuelles ; vérifie slug, années, contrôle et géométrie. */
export function readGeoOverrides(
  file: string,
  text: string,
  slugs: ReadonlySet<string>,
): Territory[] {
  const { features } = JSON.parse(text) as { features: Territory[] };
  return features.map((f, i) => {
    const where = `${file}, forme ${i + 1}`;
    const p = f.properties;
    if (!slugs.has(p.slug)) throw new Error(`${where} : slug ${p.slug} absent de polities.csv`);
    if (!Number.isInteger(p.from) || !Number.isInteger(p.to) || p.from > p.to)
      throw new Error(`${where} : années ${p.from}-${p.to}`);
    if (!CONTROLS.includes(p.control)) throw new Error(`${where} : contrôle « ${p.control} »`);
    if (p.overlord && !slugs.has(p.overlord))
      throw new Error(`${where} : suzerain ${p.overlord} absent de polities.csv`);
    if (f.geometry?.type !== "Polygon" && f.geometry?.type !== "MultiPolygon")
      throw new Error(`${where} : géométrie Polygon ou MultiPolygon attendue`);
    return {
      type: "Feature",
      properties: {
        slug: p.slug,
        from: p.from,
        to: p.to,
        control: p.control,
        overlord: p.overlord ?? null,
        overlordName: p.overlordName ?? null,
        ref: p.ref,
        note: p.note ?? null,
      },
      geometry: f.geometry,
    };
  });
}
