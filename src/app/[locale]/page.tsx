import type { Locale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ATLASES, findAtlas, REGION_ENTRIES, RELIGION_ENTRIES } from "@/atlases/config";
import { AtlasCard } from "@/components/AtlasCard";
import { SiteHeader } from "@/components/SiteHeader";
import { PortalMap } from "@/components/PortalMap";

/**
 * Portail (maquette 08) : choix d'un atlas sur une carte du monde plein écran. Sur téléphone, les
 * régions seraient trop petites à toucher : petite carte en tête, puis la liste des atlas.
 */
export default async function PortalPage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations();
  const religions = new Set(RELIGION_ENTRIES.map((r) => r.slug));
  const groups = {
    region: ATLASES.filter((a) => a.portal && !religions.has(a.slug)),
    religion: ATLASES.filter((a) => religions.has(a.slug)),
  };
  const soon = [...REGION_ENTRIES, ...RELIGION_ENTRIES].filter((r) => r.status === "coming_soon");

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
          <div className="mt-2">
            <AtlasCard atlas={findAtlas("mondial")!} />
          </div>
          {(["region", "religion"] as const).map((view) => (
            <section key={view} className="mt-6">
              <h2 className="font-heading text-accent text-xl">{t(`portal.viewLabel.${view}`)}</h2>
              <div className="mt-3 grid gap-6">
                {groups[view].map((atlas) => (
                  <AtlasCard key={atlas.slug} atlas={atlas} />
                ))}
              </div>
            </section>
          ))}
          {soon.length > 0 && (
            <p className="text-muted mt-6 text-sm">
              {t("portal.comingSoon")} :{" "}
              {soon.map((r) => t(`portal.regions.${r.slug}.name`)).join(", ")}
            </p>
          )}
        </div>
      </main>
    </div>
  );
}
