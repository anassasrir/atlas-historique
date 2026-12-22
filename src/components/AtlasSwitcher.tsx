"use client";

import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { ATLASES } from "@/atlases/config";
import { Link } from "@/i18n/navigation";
import { control } from "./ui/styles";

/**
 * Passage d'un atlas ouvert à un autre à la même année (ticket 89) : l'année de l'adresse suit le
 * lien ; l'atlas d'arrivée la ramène à sa période et le signale (`PeriodNotice`).
 */
export function AtlasSwitcher({ current }: { current: string }) {
  const t = useTranslations();
  const annee = useSearchParams().get("annee");
  const others = ATLASES.filter((a) => a.status === "active" && a.slug !== current);
  if (others.length === 0) return null;

  return (
    <details className="relative" data-testid="atlas-switcher">
      <summary
        className={`${control} text-muted hover:text-text cursor-pointer list-none px-3 py-1.5`}
      >
        {annee ? t("header.sameYear") : t("header.otherAtlases")}
      </summary>
      <ul className="border-line bg-surface absolute end-0 z-50 mt-1 min-w-48 rounded-md border py-1 shadow-xl">
        {others.map((atlas) => (
          <li key={atlas.slug}>
            <Link
              href={annee ? { pathname: `/${atlas.slug}`, query: { annee } } : `/${atlas.slug}`}
              prefetch={false}
              className="hover:bg-bg/60 block px-3 py-1.5 text-sm"
            >
              {t(`portal.regions.${atlas.slug}.name`)}
            </Link>
          </li>
        ))}
      </ul>
    </details>
  );
}
