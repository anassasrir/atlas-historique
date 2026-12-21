import { getTranslations } from "next-intl/server";
import { AtlasEmblem } from "./AtlasEmblem";

/** Image publiée d'une entité : [vignette, auteur, licence, page Commons, type]. */
export type PageImage = [src: string, author: string, license: string, page: string, kind: string];

/**
 * Illustration d'une page d'entité (plan 2026-12-13-atlas-illustrations) : portrait, calligraphie,
 * illustration de bataille ou photo, avec son crédit Commons. Sans image, un bandeau orné aux
 * couleurs du thème (décision 0005 : jamais de portrait du Prophète ni des Compagnons).
 */
export async function EntityImage({
  image,
  name,
  variant,
  atlas,
}: {
  image: PageImage | undefined;
  name: string;
  /** `portrait` : médaillon vertical ; `banner` : bandeau large. */
  variant: "portrait" | "banner";
  /** Atlas de la page : son emblème orne le bandeau sans image. */
  atlas?: string;
}) {
  const t = await getTranslations("entityImage");
  const frame =
    variant === "portrait" ? "aspect-[4/5] max-h-96 w-full" : "aspect-[16/7] max-h-80 w-full";
  if (!image)
    return (
      <div
        aria-hidden
        data-testid="entity-image-placeholder"
        className={`${frame} border-line bg-bg flex items-center justify-center rounded-lg border bg-[radial-gradient(circle_at_center,var(--color-surface),transparent_70%)]`}
      >
        <AtlasEmblem atlas={atlas} className="text-accent/30 size-16" />
      </div>
    );
  const [src, author, license, page, kind] = image;
  return (
    <figure data-testid="entity-image" data-kind={kind} className="overflow-hidden rounded-lg">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={t(`alt.${kind}`, { name })}
        loading="lazy"
        className={`${frame} border-line bg-bg rounded-lg border ${
          kind === "calligraphie" ? "object-contain p-4" : "object-cover"
        }`}
      />
      <figcaption className="text-muted mt-1 text-xs">
        <a href={page} target="_blank" rel="noopener noreferrer" className="underline">
          {t("credit", { author: author || t("unknownAuthor"), license })}
        </a>
      </figcaption>
    </figure>
  );
}
