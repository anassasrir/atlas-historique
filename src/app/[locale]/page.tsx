import type { Locale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { REGION_ENTRIES, RELIGION_ENTRIES } from "@/atlases/config";
import { AtlasRow } from "@/components/AtlasRow";
import { PortalList } from "@/components/PortalList";
import { SiteHeader } from "@/components/SiteHeader";
import { PortalMap } from "@/components/PortalMap";
import { WorldBanner } from "@/components/WorldBanner";

/**
 * Portail (maquette 08) : l'atlas mondial en bandeau, puis le choix d'un atlas sur une carte du
 * monde. Sur téléphone, les régions seraient trop petites à toucher : une ligne par atlas de la vue
 * choisie (par région ou par religion, comme sur la carte), du plus ancien au plus récent.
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
        <div className="mx-auto w-full max-w-5xl px-4 pb-4">
          <WorldBanner />
        </div>
        <div className="hidden flex-1 flex-col md:flex">
          <PortalMap />
        </div>
        <div className="px-4 pb-8 md:hidden" data-testid="portal-list">
          <p className="text-muted mb-3 flex items-center gap-3 text-xs tracking-wide uppercase">
            <span aria-hidden="true" className="bg-line h-px flex-1" />
            {t("portal.orPick")}
            <span aria-hidden="true" className="bg-line h-px flex-1" />
          </p>
          <div>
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
