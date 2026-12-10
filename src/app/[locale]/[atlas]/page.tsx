import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { Locale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { findAtlas, maxYear } from "@/atlases/config";
import { SiteHeader } from "@/components/SiteHeader";
import { MapArt } from "@/components/MapArt";
import { Timeline } from "@/components/Timeline";
import { Link } from "@/i18n/navigation";
import { clampYear } from "@/lib/calendar";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/[atlas]">): Promise<Metadata> {
  const { locale, atlas: slug } = await params;
  const atlas = findAtlas(slug);
  if (!atlas) return {};
  const t = await getTranslations({ locale: locale as Locale, namespace: "atlases" });
  return { title: t(`${atlas.slug}.name`), description: t(`${atlas.slug}.description`) };
}

/** Vue d'un atlas (maquette 02). v0.1.0 : en-tête et frise ; la carte arrive à la v0.3.0. */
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
        <SiteHeader title={name} />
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
  const { annee } = await searchParams;
  const year = clampYear(
    Array.isArray(annee) ? annee[0] : annee,
    atlas.minYear,
    max,
    atlas.defaultYear,
  );

  return (
    <div
      data-theme={atlas.theme}
      className="bg-bg text-text flex min-h-[calc(100vh-3.5rem)] flex-col"
    >
      <SiteHeader title={name} />
      <main className="flex flex-1 flex-col">
        <h1 className="sr-only">{name}</h1>
        <section
          data-testid="map-placeholder"
          className="border-line bg-surface/50 text-muted relative m-6 flex min-h-80 flex-1 items-center justify-center overflow-hidden rounded-lg border border-dashed p-12 text-center"
        >
          <MapArt slug={atlas.slug} fit="contain" className="absolute inset-4 opacity-35" />
          <p className="border-line bg-bg/80 relative rounded-md border px-4 py-2">
            {t("atlas.mapPending")}
          </p>
        </section>
        <Timeline atlas={atlas} year={year} max={max} />
      </main>
    </div>
  );
}
