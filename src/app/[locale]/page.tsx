import type { Locale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ATLASES } from "@/atlases/config";
import { AtlasCard } from "@/components/AtlasCard";
import { MapArt } from "@/components/MapArt";
import { SiteHeader } from "@/components/SiteHeader";

/** Portail : présentation et choix d'un atlas (maquette 01). */
export default async function PortalPage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("portal");

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-6 py-16">
        <section className="relative py-6 text-center">
          <MapArt slug="mondial" fit="contain" className="absolute inset-0 -z-10 opacity-15" />
          <h1 className="font-heading text-accent text-4xl tracking-wide uppercase sm:text-6xl">
            {t("heading")}
          </h1>
          <p className="text-text mt-6 text-xl">{t("lead")}</p>
          <p className="text-muted mt-2">{t("sublead")}</p>
        </section>
        <section className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {ATLASES.map((atlas) => (
            <AtlasCard key={atlas.slug} atlas={atlas} />
          ))}
        </section>
      </main>
    </>
  );
}
