import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { Locale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { findAtlas } from "@/atlases/config";
import { Breadcrumb } from "@/components/Breadcrumb";
import { SiteHeader } from "@/components/SiteHeader";
import { Link } from "@/i18n/navigation";
import { ENTITY_ATLASES, cities, polities } from "../data";

export const dynamicParams = false;

export function generateStaticParams() {
  return ENTITY_ATLASES.map((atlas) => ({ atlas }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/[atlas]/places">): Promise<Metadata> {
  const { locale, atlas } = await params;
  const t = await getTranslations({ locale: locale as Locale });
  return {
    title: `${t("placePage.citiesTitle")} · ${t(`atlases.${atlas}.name`)}`,
    description: t("placePage.citiesIntro", { count: cities(atlas, locale).length }),
  };
}

/** Liste des villes de l'atlas, par ordre alphabétique (étape 4c). */
export default async function PlacesPage({ params }: PageProps<"/[locale]/[atlas]/places">) {
  const { locale, atlas: slug } = await params;
  setRequestLocale(locale as Locale);
  const atlas = findAtlas(slug);
  if (!atlas) notFound();
  const t = await getTranslations();
  const index = polities(atlas.slug);
  const lang = locale as "fr" | "en" | "ar";
  const list = [...cities(atlas.slug, locale)].sort((a, b) => a.n.localeCompare(b.n, locale));
  return (
    <div data-theme={atlas.theme} className="bg-bg text-text min-h-[calc(100vh-3.5rem)]">
      <SiteHeader atlas={atlas.slug} />
      <main className="mx-auto max-w-5xl px-6 py-10">
        <Breadcrumb
          items={[
            { href: `/${atlas.slug}`, label: t(`atlases.${atlas.slug}.name`) },
            { label: t("placePage.cities") },
          ]}
        />
        <h1 className="font-heading text-accent mt-4 text-3xl">{t("placePage.citiesTitle")}</h1>
        <p className="text-muted mt-2">{t("placePage.citiesIntro", { count: list.length })}</p>
        <ul className="mt-8 grid gap-2 sm:grid-cols-2 lg:grid-cols-3" data-testid="place-index">
          {list.map((c) => (
            <li key={c.id}>
              <Link
                href={`/${atlas.slug}/places/${c.id}`}
                data-testid="place-link"
                className="border-line bg-surface hover:border-accent flex h-full flex-col rounded-md border px-3 py-2"
              >
                <span>{c.n}</span>
                <span className="text-muted text-xs">
                  {[...new Set(c.c.map(([s]) => index[s]?.name[lang]).filter(Boolean))].join(" · ")}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
