"use client";

import { useState } from "react";

/** Image servie par Wikimedia Commons, déjà à la bonne taille ; rien si elle n'est plus servie. */
export function RemoteImage({
  src,
  alt,
  className,
  testId,
}: {
  src: string;
  alt: string;
  className?: string;
  testId?: string;
}) {
  const [broken, setBroken] = useState<string | null>(null);
  if (src === broken) return null;
  return (
    // Vignette Commons déjà à la bonne taille : pas d'optimisation Next.js nécessaire.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      data-testid={testId}
      src={src}
      alt={alt}
      onError={() => setBroken(src)}
      loading="lazy"
      referrerPolicy="no-referrer"
      className={className}
    />
  );
}
