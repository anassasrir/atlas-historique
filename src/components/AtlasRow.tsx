import { useTranslations } from "next-intl";
import { themeOf, type PortalEntry } from "@/atlases/config";
import { Link } from "@/i18n/navigation";
import { AtlasEmblem } from "./AtlasEmblem";

/**
 * Ligne d'un atlas dans la liste du portail sur téléphone : emblème, nom et période sur une
 * seule ligne tactile ; un atlas à venir n'est pas un lien et porte « Bientôt disponible ».
 */
export function AtlasRow({ entry }: { entry: PortalEntry }) {
  const t = useTranslations();
  const active = entry.status === "active";
  const body = (
    <>
      <span className="border-line bg-bg flex size-11 shrink-0 items-center justify-center rounded-md border">
        <AtlasEmblem atlas={entry.slug} className="size-7" />
      </span>
      <span className="min-w-0 flex-1">
        <span
          data-heading={themeOf(entry.slug)}
          className="font-heading text-text block truncate text-base"
        >
          {t(`portal.regions.${entry.slug}.name`)}
        </span>
        <span className="text-muted block truncate text-xs">
          {t(`portal.regions.${entry.slug}.period`)}
        </span>
      </span>
      {active ? (
        <span aria-hidden="true" className="text-accent text-lg rtl:rotate-180">
          ›
        </span>
      ) : (
        <span className="border-line text-muted shrink-0 rounded-full border px-2 py-0.5 text-xs">
          {t("portal.comingSoon")}
        </span>
      )}
    </>
  );
  const className =
    "border-line bg-surface flex min-h-16 items-center gap-3 rounded-lg border px-3 py-2";
  return active ? (
    <Link
      href={`/${entry.slug}`}
      prefetch={false}
      data-theme={themeOf(entry.slug)}
      data-testid={`atlas-row-${entry.slug}`}
      className={`${className} hover:border-accent focus-visible:border-accent motion-safe:transition-colors`}
    >
      {body}
    </Link>
  ) : (
    <div
      data-theme={themeOf(entry.slug)}
      data-testid={`atlas-row-${entry.slug}`}
      data-status={entry.status}
      className={`${className} opacity-70`}
    >
      {body}
    </div>
  );
}
