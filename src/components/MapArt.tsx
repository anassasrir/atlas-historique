/**
 * Carte d'illustration d'un atlas (terres et graticule, Natural Earth), teintée par le thème :
 * le SVG de public/maps/ sert de masque, la couleur est celle de l'accent du thème actif.
 * Générée par `pnpm maps:generate`. Une carte ne s'inverse pas en arabe.
 */
export function MapArt({
  slug,
  fit = "cover",
  className = "",
}: {
  slug: string;
  fit?: "cover" | "contain";
  className?: string;
}) {
  const mask = `url(/maps/${slug}.svg)`;
  return (
    <div
      aria-hidden="true"
      data-testid={`map-art-${slug}`}
      className={`bg-accent ${className}`}
      style={{
        maskImage: mask,
        WebkitMaskImage: mask,
        maskSize: fit,
        WebkitMaskSize: fit,
        maskPosition: "center",
        WebkitMaskPosition: "center",
        maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat",
      }}
    />
  );
}
