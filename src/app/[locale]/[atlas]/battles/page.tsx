import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { Locale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { findAtlas } from "@/atlases/config";
import { Breadcrumb } from "@/components/Breadcrumb";
import { SiteHeader } from "@/components/SiteHeader";
import { Link } from "@/i18n/navigation";
import { century } from "@/lib/calendar";
import { centuryValuesOf } from "@/lib/year-label";
import { ENTITY_ATLASES, battles } from "../data";

export const dynamicParams = false;

export function generateStaticParams() {
  return ENTITY_ATLASES.map((atlas) => ({ atlas }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/[atlas]/battles">): Promise<Metadata> {
  const { locale, atlas } = await params;
  const t = await getTranslations({ locale: locale as Locale });
  return {
    title: `${t("placePage.battlesTitle")} · ${t(`atlases.${atlas}.name`)}`,
    description: t("placePage.battlesIntro", { count: battles(atlas, locale).length }),
  };
}

/** Liste des batailles de l'atlas par siècle (étape 4c). */
export default async function BattlesPage({ params }: PageProps<"/[locale]/[atlas]/battles">) {
  const { locale, atlas: slug } = await params;
  setRequestLocale(locale as Locale);
  const atlas = findAtlas(slug);
  if (!atlas) notFound();
  const t = await getTranslations();
  const list = [...battles(atlas.slug, locale)].sort((a, b) => a.y - b.y || a.n.localeCompare(b.n));
  const groups = new Map<number, typeof list>();
  for (const b of list) groups.set(century(b.y), [...(groups.get(century(b.y)) ?? []), b]);
  return (
    <div data-theme={atlas.theme} className="bg-bg text-text min-h-[calc(100vh-3.5rem)]">
      <SiteHeader atlas={atlas.slug} />
      <main className="mx-auto max-w-5xl px-6 py-10">
        <Breadcrumb
          items={[
            { href: `/${atlas.slug}`, label: t(`atlases.${atlas.slug}.name`) },
            { label: t("placePage.battles") },
          ]}
        />
        <h1 className="font-heading text-accent mt-4 text-3xl">{t("placePage.battlesTitle")}</h1>
        <p className="text-muted mt-2">{t("placePage.battlesIntro", { count: list.length })}</p>
        <div className="mt-8 space-y-8" data-testid="battle-index">
          {[...groups].map(([c, group]) => (
            <section key={c} aria-labelledby={`siecle-${c}`}>
              <h2 id={`siecle-${c}`} className="font-heading text-accent text-xl">
                {t("timeline.century", centuryValuesOf(c))}
              </h2>
              <ul className="mt-3 grid gap-x-4 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
                {group.map((b) => (
                  <li key={b.id}>
                    <span className="text-muted me-2 text-xs tabular-nums">{String(b.y)}</span>
                    <Link
                      href={`/${atlas.slug}/battles/${b.id}`}
                      data-testid="battle-link"
                      className="hover:text-accent"
                    >
                      {b.n}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </main>
    </div>
  );
}
