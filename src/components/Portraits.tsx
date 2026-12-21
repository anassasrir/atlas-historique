"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { lifeText } from "@/lib/life";
import type { PageImage } from "./EntityImage";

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
  const [broken, setBroken] = useState<string | null>(null);
  if (!image || image[0] === broken) return null;
  const [src, , , , kind] = image;
  return (
    // Vignette Commons déjà à la bonne taille : pas d'optimisation Next.js nécessaire.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      data-testid="portrait"
      src={src}
      alt={t(`alt.${kind}`, { name })}
      onError={() => setBroken(src)}
      loading="lazy"
      referrerPolicy="no-referrer"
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
              {lifeText(item.life)}
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
