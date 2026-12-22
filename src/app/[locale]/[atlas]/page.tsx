import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { Locale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { findAtlas, maxYear } from "@/atlases/config";
import { SiteHeader } from "@/components/SiteHeader";
import { MapArt } from "@/components/MapArt";
import { AtlasExplorer } from "@/components/AtlasExplorer";
import { Link } from "@/i18n/navigation";
import { clampYear } from "@/lib/calendar";
import { parseLayers, parseView } from "@/lib/map-layers";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/[atlas]">): Promise<Metadata> {
  const { locale, atlas: slug } = await params;
  const atlas = findAtlas(slug);
  if (!atlas) return {};
  const t = await getTranslations({ locale: locale as Locale, namespace: "atlases" });
  return { title: t(`${atlas.slug}.name`), description: t(`${atlas.slug}.description`) };
}

/** Vue d'un atlas (maquette 02). carte des territoires de l'année et frise. */
export default async function AtlasPage({ params, searchParams }: PageProps<"/[locale]/[atlas]">) {
  const { locale, atlas: slug } = await params;
  setRequestLocale(locale as Locale);
  const atlas = findAtlas(slug);
  if (!atlas) notFound();
  const t = await getTranslations();
  const name = t(`atlases.${atlas.slug}.name`);

  if (atlas.status === "coming_soon") {
    return (
      <div
        data-theme={atlas.theme}
        className="bg-bg text-text flex min-h-[calc(100vh-3.5rem)] flex-col"
      >
        <SiteHeader atlas={atlas.slug} back="portal" />
        <main className="relative isolate mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-6 py-24 text-center">
          <MapArt slug={atlas.slug} fit="contain" className="absolute inset-0 -z-10 opacity-15" />
          <h1 className="font-heading text-accent text-3xl">{t("atlas.comingSoonTitle")}</h1>
          <p className="text-muted mt-4">{t("atlas.comingSoonText")}</p>
          <Link href="/" className="text-accent mt-8 underline underline-offset-4">
            {t("atlas.back")}
          </Link>
        </main>
      </div>
    );
  }

  const max = maxYear();
  const { annee, calques, z, c } = await searchParams;
  const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);
  const year = clampYear(first(annee), atlas.minYear, max, atlas.defaultYear);
  // Année demandée hors de la période (lien depuis un autre atlas) : signalée sur la carte.
  const asked = Number.parseInt(first(annee) ?? "", 10);
  const requestedYear = Number.isFinite(asked) && asked !== year && asked !== 0 ? asked : undefined;

  return (
    // Téléphone : sans pied de page, la carte occupe tout l'écran visible (barres du navigateur
    // comprises, d'où dvh).
    <div
      data-theme={atlas.theme}
      className="bg-bg text-text flex min-h-[calc(100vh-3.5rem)] flex-col max-md:h-dvh max-md:min-h-0"
    >
      <SiteHeader atlas={atlas.slug} back="portal" />
      <main className="flex flex-1 flex-col">
        <h1 className="sr-only">{name}</h1>
        <AtlasExplorer
          atlas={atlas}
          initialYear={year}
          requestedYear={requestedYear}
          max={max}
          initialLayers={parseLayers(first(calques))}
          initialView={parseView(first(z), first(c))}
        />
      </main>
    </div>
  );
}
