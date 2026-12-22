"use client";

import { useLocale, useTranslations } from "next-intl";
import { lifeText } from "@/lib/life";
import { yearText } from "@/lib/year-label";
import type { PageImage } from "./EntityImage";
import { RemoteImage } from "./RemoteImage";

/** Portrait d'un personnage (vignette Commons) ; rien si l'image n'est plus servie. */
export function Portrait({
  image,
  name,
  className = "",
}: {
  image: PageImage | undefined;
  name: string;
  className?: string;
}) {
  const t = useTranslations("entityImage");
  if (!image) return null;
  const [src, , , , kind] = image;
  return (
    <RemoteImage
      testId="portrait"
      src={src}
      alt={t(`alt.${kind}`, { name })}
      className={`border-line bg-bg shrink-0 rounded border ${
        kind === "calligraphie" ? "object-contain p-1" : "object-cover object-top"
      } ${className}`}
    />
  );
}

export interface PortraitItem {
  id: string;
  name: string;
  life: readonly [number | null, number | null];
  image: PageImage;
  href: string;
}

/** Galerie de portraits d'un État : ses personnages les plus connus, à faire défiler. */
export function PortraitStrip({
  items,
  onOpen,
}: {
  items: readonly PortraitItem[];
  /** Ouvre la fiche sur la carte ; renvoie `false` pour suivre le lien vers la page. */
  onOpen?: (id: string) => boolean;
}) {
  const locale = useLocale();
  return (
    <ul data-testid="portrait-strip" className="flex gap-3 overflow-x-auto pb-2">
      {items.map((item) => (
        <li key={item.id} className="w-20 shrink-0">
          <a
            href={item.href}
            onClick={(event) => {
              if (onOpen?.(item.id)) event.preventDefault();
            }}
            className="hover:text-accent block text-center text-xs"
          >
            <Portrait
              image={item.image}
              name={item.name}
              className="hover:border-accent aspect-[4/5] w-full"
            />
            <span className="mt-1 line-clamp-2 leading-tight font-semibold">{item.name}</span>
            <span dir="ltr" className="text-muted block text-[0.7rem]">
              {lifeText(item.life, (y) => yearText(y, locale))}
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
