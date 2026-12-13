import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { Locale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { findAtlas } from "@/atlases/config";
import { Breadcrumb } from "@/components/Breadcrumb";
import { PageLayout } from "@/components/ui/PageLayout";
import { PageTitle, SectionTitle } from "@/components/ui/PageTitle";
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
    <PageLayout atlas={atlas.slug} theme={atlas.theme} width="text">
      <Breadcrumb
        items={[
          { href: `/${atlas.slug}`, label: t(`atlases.${atlas.slug}.name`) },
          { label: t("figurePage.figures") },
        ]}
      />
      <PageTitle className="mt-4">{t("figurePage.indexTitle")}</PageTitle>
      <p className="text-muted mt-2">{t("figurePage.indexIntro", { count: list.length })}</p>
      <div className="mt-8 space-y-8" data-testid="figure-index">
        {figuresByCentury(list).map(([century, group]) => (
          <section key={century} aria-labelledby={`siecle-${century}`}>
            <SectionTitle id={`siecle-${century}`}>
              {t("timeline.century", centuryValuesOf(century))}
            </SectionTitle>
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
    </PageLayout>
  );
}
