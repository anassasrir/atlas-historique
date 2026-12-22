import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { Locale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { findAtlas } from "@/atlases/config";
import { Breadcrumb } from "@/components/Breadcrumb";
import { PageLayout } from "@/components/ui/PageLayout";
import { PageTitle, SectionTitle } from "@/components/ui/PageTitle";
import { Link } from "@/i18n/navigation";
import { byCentury } from "@/lib/dynasty-page";
import { centuryKey, centuryValuesOf, yearText } from "@/lib/year-label";
import { ENTITY_ATLASES, polities } from "../data";

export const dynamicParams = false;

export function generateStaticParams() {
  return ENTITY_ATLASES.map((atlas) => ({ atlas }));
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
    <PageLayout atlas={atlas.slug} theme={atlas.theme} width="text">
      <Breadcrumb
        items={[
          { href: `/${atlas.slug}`, label: t(`atlases.${atlas.slug}.name`) },
          { label: t("dynasty.dynasties") },
        ]}
      />
      <PageTitle className="mt-4">{t("dynasty.indexTitle")}</PageTitle>
      <p className="text-muted mt-2">
        {t("dynasty.indexIntro", { count: Object.keys(index).length })}
      </p>
      <div className="mt-8 space-y-8" data-testid="dynasty-index">
        {byCentury(index).map(([century, slugs]) => (
          <section key={century} aria-labelledby={`siecle-${century}`}>
            <SectionTitle id={`siecle-${century}`}>
              {t(centuryKey(century), centuryValuesOf(century))}
            </SectionTitle>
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
                          ? t("map.since", { start: yearText(p.start ?? 0, locale) })
                          : t("map.dates", {
                              start: yearText(p.start ?? 0, locale),
                              end: yearText(p.end, locale),
                            })}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </PageLayout>
  );
}
