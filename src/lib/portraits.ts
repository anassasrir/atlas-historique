import type { FigureRecord } from "./map-layers";

type Image = [src: string, author: string, license: string, page: string, kind: string];

/** Personnages d'un État qui ont un portrait, les plus connus d'abord. */
export function portraitsOf(
  slug: string,
  figures: readonly FigureRecord[],
  images: Readonly<Record<string, Image>>,
  base: string,
  max = 12,
) {
  return figures
    .filter((f) => f.d === slug && images[f.id]?.[4] === "portrait")
    .sort((a, b) => b.r - a.r)
    .slice(0, max)
    .map((f) => ({
      id: f.id,
      name: f.n,
      life: f.life,
      image: images[f.id]!,
      href: `${base}/figures/${f.id}`,
    }));
}
