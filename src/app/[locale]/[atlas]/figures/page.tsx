import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { Locale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { findAtlas } from "@/atlases/config";
import { SiteHeader } from "@/components/SiteHeader";
import { Link } from "@/i18n/navigation";
import { figuresByCentury } from "@/lib/figure-page";
import { centuryValuesOf } from "@/lib/year-label";
import { ENTITY_ATLASES, figures } from "../data";

export const dynamicParams = false;

export function generateStaticParams() {
  return ENTITY_ATLASES.map((atlas) => ({ atlas }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/[atlas]/figures">): Promise<Metadata> {
  const { locale, atlas } = await params;
  const t = await getTranslations({ locale: locale as Locale });
  return {
    title: `${t("figurePage.indexTitle")} · ${t(`atlases.${atlas}.name`)}`,
    description: t("figurePage.indexIntro", { count: figures(atlas, locale).length }),
  };
}

/** Liste des personnages de l'atlas par siècle de naissance (étape 4b). */
export default async function FiguresPage({ params }: PageProps<"/[locale]/[atlas]/figures">) {
  const { locale, atlas: slug } = await params;
  setRequestLocale(locale as Locale);
  const atlas = findAtlas(slug);
  if (!atlas) notFound();
  const t = await getTranslations();
  const list = figures(atlas.slug, locale);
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
          <span aria-current="page">{t("figurePage.figures")}</span>
        </nav>
        <h1 className="font-heading text-accent mt-4 text-3xl">{t("figurePage.indexTitle")}</h1>
        <p className="text-muted mt-2">{t("figurePage.indexIntro", { count: list.length })}</p>
        <div className="mt-8 space-y-8" data-testid="figure-index">
          {figuresByCentury(list).map(([century, group]) => (
            <section key={century} aria-labelledby={`siecle-${century}`}>
              <h2 id={`siecle-${century}`} className="font-heading text-accent text-xl">
                {t("timeline.century", centuryValuesOf(century))}
              </h2>
              <ul className="mt-3 grid gap-x-4 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
                {group.map((f) => (
                  <li key={f.id}>
                    <Link
                      href={`/${atlas.slug}/figures/${f.id}`}
                      data-testid="figure-link"
                      className="hover:text-accent"
                    >
                      {f.f && (
                        <>
                          <span aria-hidden className="text-accent me-1">
                            ★
                          </span>
                          <span className="sr-only">{t("figurePage.famous")} : </span>
                        </>
                      )}
                      {f.n}
                    </Link>{" "}
                    <span className="text-muted text-xs">
                      ({f.life[0] === null ? "?" : String(f.life[0])} –{" "}
                      {f.life[1] === null ? "?" : String(f.life[1])})
                    </span>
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
