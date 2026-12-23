import { useTranslations } from "next-intl";
import { ATLASES, themeOf } from "@/atlases/config";
import { Link } from "@/i18n/navigation";
import { AtlasTitle } from "./AtlasTitle";
import { MapArt } from "./MapArt";
import { primaryButton } from "./ui/styles";

/** Atlas réunis par l'atlas mondial : tous les atlas ouverts, sauf lui. */
const GATHERED = ATLASES.filter((a) => a.status === "active" && a.slug !== "mondial").length;

/**
 * Atlas mondial en tête du portail, au même endroit sur téléphone et sur ordinateur : la vue
 * d'ensemble d'abord, puis « ou un atlas en particulier » et le choix par région ou par religion.
 * Sur téléphone, la carte du monde au-dessus du texte ; sur ordinateur, à côté, en bandeau.
 */
export function WorldBanner() {
  const t = useTranslations();
  return (
    <section
      data-theme={themeOf("mondial")}
      data-testid="portal-world-banner"
      aria-labelledby="portal-world-title"
      className="border-accent bg-surface shadow-accent/20 overflow-hidden rounded-lg border shadow-lg md:flex md:items-center md:gap-6 md:px-6 md:py-4"
    >
      <div className="border-line bg-bg relative h-24 border-b md:h-20 md:w-40 md:shrink-0 md:rounded md:border">
        <MapArt slug="mondial" className="absolute inset-2 opacity-70" />
      </div>
      <div className="flex flex-col gap-3 p-4 md:flex-1 md:flex-row md:items-center md:gap-6 md:p-0">
        <div className="min-w-0 md:flex-1">
          <h2 id="portal-world-title">
            <AtlasTitle atlas="mondial" />
          </h2>
          <p className="text-text/90 mt-1 text-sm">{t("atlases.mondial.description")}</p>
          <p className="text-muted mt-1 text-xs">{t("portal.worldMeta", { count: GATHERED })}</p>
        </div>
        <Link
          href="/mondial"
          prefetch={false}
          data-testid="portal-world"
          className={`${primaryButton} w-full shrink-0 whitespace-nowrap md:w-auto`}
        >
          {t("portal.openWorld")} <span className="rtl:rotate-180">→</span>
        </Link>
      </div>
    </section>
  );
}
