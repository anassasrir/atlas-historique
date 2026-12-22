import type { ReactNode } from "react";
import { themeOf } from "@/atlases/config";
import type { ThemeId } from "@/theme/themes";

/** Rose des vents (maquette 07) : atlas mondial et pages communes. */
const COMPASS = (
  <>
    <circle cx="16" cy="16" r="9" />
    <path d="M16 2l3 11 11 3-11 3-3 11-3-11-11-3 11-3z" />
    <circle cx="16" cy="16" r="1.5" fill="currentColor" />
  </>
);

/** Dessins au trait dans un carré de 32, en couleur courante. */
const SHAPES: Record<ThemeId, ReactNode> = {
  portal: COMPASS,
  global: COMPASS,
  /** Étoile à huit branches (rub el hizb), réservée au monde musulman. */
  muslim: (
    <>
      <rect x="7" y="7" width="18" height="18" />
      <rect x="7" y="7" width="18" height="18" transform="rotate(45 16 16)" />
      <circle cx="16" cy="16" r="3" fill="currentColor" stroke="none" />
    </>
  ),
  /** Couronne, commune aux royaumes et aux empires, sans emblème d'un pays. */
  european: (
    <>
      <path d="M6 22.5L4.5 11l6.5 5.5L16 7l5 9.5 6.5-5.5L26 22.5z" />
      <path d="M6 26.5h20" />
      <circle cx="4.5" cy="9" r="1.6" fill="currentColor" stroke="none" />
      <circle cx="16" cy="5" r="1.6" fill="currentColor" stroke="none" />
      <circle cx="27.5" cy="9" r="1.6" fill="currentColor" stroke="none" />
    </>
  ),
  /** Pyramide à degrés sous le soleil : Mésoamérique et Andes. */
  americas: (
    <>
      <path d="M3 28v-4.5h4V19h4v-4.5h10V19h4v4.5h4V28z" />
      <path d="M14 28V14.5M18 28V14.5" />
      <circle cx="16" cy="7.5" r="2.5" fill="currentColor" stroke="none" />
      <path d="M16 1.5v1.8M9.8 7.5h1.8M20.4 7.5h1.8M11.6 3.1l1.3 1.3M20.4 3.1l-1.3 1.3" />
    </>
  ),
  /** Croix simple, commune aux Églises. */
  christian: <path d="M16 3v26M8 10.5h16" />,
  /** Roue du dharma à huit rayons. */
  buddhist: (
    <>
      <circle cx="16" cy="16" r="11" />
      <circle cx="16" cy="16" r="2.5" />
      <path d="M16 5v8.5M16 18.5V27M5 16h8.5M18.5 16H27M8.2 8.2l6 6M17.8 17.8l6 6M23.8 8.2l-6 6M14.2 17.8l-6 6" />
    </>
  ),
  /** Lotus. */
  hindu: (
    <>
      <path d="M16 26c-2.5-3-3.5-6.5-3-10 .4-3 1.5-5.5 3-8 1.5 2.5 2.6 5 3 8 .5 3.5-.5 7-3 10z" />
      <path d="M16 26c-4 0-8-2-10.5-6 3-1 6-.5 8 1M16 26c4 0 8-2 10.5-6-3-1-6-.5-8 1" />
      <path d="M5 27h22" />
    </>
  ),
  /** Menorah à sept branches. */
  jewish: (
    <path d="M16 6v20M10 27h12M12 10c0 5 1.5 8 4 8s4-3 4-8M9 10c0 7 2.5 11 7 11s7-4 7-11M6 10c0 9 3.5 14 10 14s10-5 10-14" />
  ),
  /** Arbre de la savane. */
  african: (
    <>
      <path d="M4 14c0-3.5 4-3.5 6-6 2.5-3 9.5-3 12 0 2 2.5 6 2.5 6 6 0 3-4 4-6 2.5-3 2-9 2-12 0-2 1.5-6 .5-6-2.500z" />
      <path d="M13 28c1-3.5 1-6.5-.5-10M19 28c-1-3.5-1-6.5.5-10M8 28h16" />
    </>
  ),
  /** Lotus, partagé de l'Inde au Japon. */
  asian: (
    <>
      <path d="M16 5c4.5 5 4.5 12 0 18-4.5-6-4.5-13 0-18z" />
      <path d="M11.8 12.500C9.5 11 7 10.5 7 10.5 7 17 10 21.5 16 23M20.2 12.500c2.3-1.5 4.8-2 4.8-2 0 6.5-3 11-9 12.5" />
      <path d="M7.3 15.500C5 15.5 3 16.5 3 16.5 5 21.5 10 24 16 23M24.7 15.500c2.3 0 4.3 1 4.3 1-2 5-7 7.5-13 6.500M10 27.500h12" />
    </>
  ),
};

/** Tracé de l'emblème, à poser dans un `<svg>` de 32 sur 32. */
export function EmblemShape({ atlas }: { atlas?: string }) {
  return (
    <g
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {SHAPES[themeOf(atlas)]}
    </g>
  );
}

/** Emblème d'un atlas (en-tête, bandeau sans image) ; hors d'un atlas, la rose des vents. */
export function AtlasEmblem({
  atlas,
  className = "size-8",
}: {
  atlas?: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={className}
      data-testid="atlas-emblem"
      data-emblem={themeOf(atlas)}
    >
      <EmblemShape atlas={atlas} />
    </svg>
  );
}
