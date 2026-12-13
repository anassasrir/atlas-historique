import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { Locale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { findAtlas } from "@/atlases/config";
import { SiteHeader } from "@/components/SiteHeader";
import { Link } from "@/i18n/navigation";
import { byCentury } from "@/lib/dynasty-page";
import { centuryValuesOf } from "@/lib/year-label";
import { DYNASTY_ATLASES, polities } from "./data";

export const dynamicParams = false;

export function generateStaticParams() {
  return DYNASTY_ATLASES.map((atlas) => ({ atlas }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/[atlas]/dynasties">): Promise<Metadata> {
  const { locale, atlas } = await params;
  const t = await getTranslations({ locale: locale as Locale });
  return {
    title: `${t("dynasty.indexTitle")} · ${t(`atlases.${atlas}.name`)}`,
    description: t("dynasty.indexIntro", { count: Object.keys(polities(atlas)).length }),
  };
}

/** Liste des dynasties de l'atlas par siècle de fondation (étape 4a). */
export default async function DynastiesPage({ params }: PageProps<"/[locale]/[atlas]/dynasties">) {
  const { locale, atlas: slug } = await params;
  setRequestLocale(locale as Locale);
  const atlas = findAtlas(slug);
  if (!atlas) notFound();
  const t = await getTranslations();
  const index = polities(atlas.slug);
  const lang = locale as "fr" | "en" | "ar";
  return (
    <div data-theme={atlas.theme} className="bg-bg text-text min-h-[calc(100vh-3.5rem)]">
      <SiteHeader atlas={atlas.slug} />
      <main className="mx-auto max-w-5xl px-6 py-10">
        <nav aria-label={t("dynasty.breadcrumb")} className="text-muted text-sm">
          <Link href={`/${atlas.slug}`} className="hover:text-accent">
            {t(`atlases.${atlas.slug}.name`)}
          </Link>
          <span aria-hidden className="mx-2">
            ›
          </span>
          <span aria-current="page">{t("dynasty.dynasties")}</span>
        </nav>
        <h1 className="font-heading text-accent mt-4 text-3xl">{t("dynasty.indexTitle")}</h1>
        <p className="text-muted mt-2">
          {t("dynasty.indexIntro", { count: Object.keys(index).length })}
        </p>
        <div className="mt-8 space-y-8" data-testid="dynasty-index">
          {byCentury(index).map(([century, slugs]) => (
            <section key={century} aria-labelledby={`siecle-${century}`}>
              <h2 id={`siecle-${century}`} className="font-heading text-accent text-xl">
                {t("timeline.century", centuryValuesOf(century))}
              </h2>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {slugs.map((s) => {
                  const p = index[s]!;
                  return (
                    <li key={s}>
                      <Link
                        href={`/${atlas.slug}/dynasties/${s}`}
                        data-testid="dynasty-link"
                        className="border-line bg-surface hover:border-accent flex h-full flex-col rounded-md border px-3 py-2"
                      >
                        <span>{p.name[lang]}</span>
                        <span className="text-muted text-xs">
                          {p.end === null
                            ? t("map.since", { start: String(p.start) })
                            : t("map.dates", { start: String(p.start), end: String(p.end) })}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      </main>
    </div>
  );
}
