import type { Locale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { REGION_ENTRIES, RELIGION_ENTRIES, themeOf } from "@/atlases/config";
import { AtlasRow } from "@/components/AtlasRow";
import { AtlasTitle } from "@/components/AtlasTitle";
import { MapArt } from "@/components/MapArt";
import { PortalList } from "@/components/PortalList";
import { SiteHeader } from "@/components/SiteHeader";
import { PortalMap } from "@/components/PortalMap";
import { primaryButton } from "@/components/ui/styles";
import { Link } from "@/i18n/navigation";

/**
 * Portail (maquette 08) : choix d'un atlas sur une carte du monde plein écran. Sur téléphone, les
 * régions seraient trop petites à toucher : l'atlas mondial en tête, puis une ligne par atlas de
 * la vue choisie (par région ou par religion, comme sur la carte).
 */
export default async function PortalPage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations();

  return (
    <div className="flex min-h-[calc(100dvh-3.5rem)] flex-col">
      <SiteHeader />
      <main className="flex flex-1 flex-col">
        <div className="px-4 pt-4 pb-3 text-center">
          <h1 className="sr-only">{t("portal.heading")}</h1>
          <p className="text-muted text-sm">{t("portal.lead")}</p>
        </div>
        <div className="hidden flex-1 flex-col md:flex">
          <PortalMap />
        </div>
        <div className="px-4 pb-8 md:hidden" data-testid="portal-list">
          <Link
            href="/mondial"
            prefetch={false}
            data-theme={themeOf("mondial")}
            data-testid="portal-world-card"
            className="border-accent bg-surface shadow-accent/20 block overflow-hidden rounded-lg border shadow-lg"
          >
            <div className="border-line bg-bg relative h-24 border-b">
              <MapArt slug="mondial" className="absolute inset-2 opacity-70" />
            </div>
            <div className="flex items-center gap-3 p-4">
              <div className="min-w-0 flex-1">
                <AtlasTitle atlas="mondial" />
                <p className="text-muted mt-1 text-xs">{t("atlases.mondial.tagline")}</p>
              </div>
              <span className={`${primaryButton} shrink-0 text-sm`}>
                {t("portal.open")} <span className="rtl:rotate-180">→</span>
              </span>
            </div>
          </Link>
          <div className="mt-5">
            <PortalList
              region={REGION_ENTRIES.map((entry) => (
                <li key={entry.slug}>
                  <AtlasRow entry={entry} />
                </li>
              ))}
              religion={RELIGION_ENTRIES.map((entry) => (
                <li key={entry.slug}>
                  <AtlasRow entry={entry} />
                </li>
              ))}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
