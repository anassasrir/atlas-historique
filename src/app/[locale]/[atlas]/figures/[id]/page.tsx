import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { Locale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { findAtlas } from "@/atlases/config";
import { EntityImage } from "@/components/EntityImage";
import { SiteHeader } from "@/components/SiteHeader";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { hijriLabel } from "@/lib/calendar";
import { contemporaryFigures, figureQuery } from "@/lib/figure-page";
import { ENTITY_ATLASES, famous, figures, images, polities } from "../../data";

export const dynamicParams = false;

export function generateStaticParams() {
  return ENTITY_ATLASES.flatMap((atlas) =>
    figures(atlas, routing.defaultLocale).map((f) => ({ atlas, id: f.id })),
  );
}

type Lang = "fr" | "en" | "ar";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/[atlas]/figures/[id]">): Promise<Metadata> {
  const { locale, atlas, id } = await params;
  const f = figures(atlas, locale).find((x) => x.id === id);
  if (!f) return {};
  const t = await getTranslations({ locale: locale as Locale });
  return {
    title: `${f.n} · ${t(`atlases.${atlas}.name`)}`,
    description: famous(atlas, locale)[id]?.bio?.[0] ?? f.role,
    alternates: {
      languages: Object.fromEntries(
        routing.locales.map((l) => [l, `/${l}/${atlas}/figures/${id}`]),
      ),
    },
  };
}

const card = "border-line bg-surface rounded-lg border";

/**
 * Page complète d'un personnage (étape 4b) : la fiche Lumni de la carte en pleine page, pour les
 * personnages célèbres ; vie, rôle, lieu et dynastie pour les autres. Aucune image (décision 0005).
 */
export default async function FigurePage({ params }: PageProps<"/[locale]/[atlas]/figures/[id]">) {
  const { locale, atlas: atlasSlug, id } = await params;
  setRequestLocale(locale as Locale);
  const atlas = findAtlas(atlasSlug);
  const all = figures(atlasSlug, locale);
  const f = all.find((x) => x.id === id);
  if (!atlas || !f) notFound();
  const lang = locale as Lang;
  const t = await getTranslations();
  const record = famous(atlasSlug, locale)[id];
  const index = polities(atlasSlug);
  const dynasty = f.d ? index[f.d] : undefined;
  const others = contemporaryFigures(all, id);
  const [born, died] = f.life;
  const year = (value: number | null) => {
    if (value === null) return t("figurePage.unknown");
    const hijri = hijriLabel(value);
    return hijri ? t("map.layers.yearHijri", { year: String(value), hijri }) : String(value);
  };

  return (
    <div data-theme={atlas.theme} className="bg-bg text-text min-h-[calc(100vh-3.5rem)]">
      <SiteHeader atlas={atlas.slug} />
      <main className="mx-auto max-w-7xl px-4 py-6 md:px-6">
        <nav aria-label={t("dynasty.breadcrumb")} className="text-muted text-sm">
          <Link href={`/${atlas.slug}`} className="hover:text-accent">
            {t(`atlases.${atlas.slug}.name`)}
          </Link>
          <span aria-hidden className="mx-2">
            ›
          </span>
          <Link href={`/${atlas.slug}/figures`} className="hover:text-accent">
            {t("figurePage.figures")}
          </Link>
          <span aria-hidden className="mx-2">
            ›
          </span>
          <span aria-current="page" className="text-text">
            {f.n}
          </span>
        </nav>

        <div className="mt-6 grid gap-6 lg:grid-cols-[18rem_minmax(0,1fr)_15rem]">
          <aside className="space-y-4" data-testid="figure-identity">
            <EntityImage image={images(atlasSlug)[id]} name={f.n} variant="portrait" />
            <dl className={`${card} space-y-2 p-4 text-sm`}>
              {f.f && (
                <div>
                  <dt className="text-muted inline">{t("figurePage.domain")} : </dt>
                  <dd className="text-accent inline font-semibold">
                    {t(`map.famous.domains.${f.f}`)}
                  </dd>
                </div>
              )}
              <div>
                <dt className="text-muted inline">{t("figurePage.life")} : </dt>
                <dd className="inline" data-testid="figure-page-life">
                  <bdi>{year(born)}</bdi> – <bdi>{year(died)}</bdi>
                </dd>
              </div>
              {f.role && (
                <div>
                  <dt className="text-muted inline">{t("figurePage.role")} : </dt>
                  <dd className="inline">{f.role}</dd>
                </div>
              )}
              {f.p && (
                <div>
                  <dt className="text-muted inline">{t("figurePage.place")} : </dt>
                  <dd className="inline">{f.p}</dd>
                </div>
              )}
              {f.d && dynasty && (
                <div>
                  <dt className="text-muted inline">{t("figurePage.dynasty")} : </dt>
                  <dd className="inline">
                    <Link
                      href={`/${atlas.slug}/dynasties/${f.d}`}
                      data-testid="figure-page-dynasty"
                      className="text-accent underline underline-offset-4"
                    >
                      {dynasty.name[lang]}
                    </Link>
                  </dd>
                </div>
              )}
            </dl>
            <Link
              href={`/${atlas.slug}?${figureQuery(f)}`}
              data-testid="figure-page-locate"
              className="bg-accent text-on-accent flex min-h-11 items-center justify-center rounded-md px-4 py-2 font-semibold hover:opacity-90"
            >
              {t("dynasty.locate")}
            </Link>
          </aside>

          <article className={`${card} min-w-0 p-5 md:p-8`}>
            {f.f && (
              <p className="text-accent text-xs font-semibold tracking-wide uppercase">
                {t("figurePage.famous")}
              </p>
            )}
            <h1 className="font-heading text-accent text-3xl" data-testid="figure-page-title">
              {f.n}
              {record?.ar && lang !== "ar" && (
                <>
                  {" "}
                  <bdi lang="ar" className="text-text text-2xl">
                    ({record.ar})
                  </bdi>
                </>
              )}
            </h1>
            {record?.con && (
              <p className="text-muted mt-2" data-testid="figure-page-contemporary">
                {t("figurePage.worldContemporary", {
                  name: record.con[0],
                  born: String(record.con[1]),
                  died: String(record.con[2]),
                })}
              </p>
            )}

            <section className="mt-6" aria-labelledby="biographie">
              <h2 id="biographie" className="font-heading text-accent text-xl">
                {t("map.famous.bio")}
              </h2>
              {record?.bio && record.bio.length > 0 ? (
                <div
                  className="mt-3 space-y-3 leading-relaxed"
                  lang={record.lang}
                  data-testid="figure-page-bio"
                >
                  {record.bio.map((paragraph, i) => (
                    <p key={i}>{paragraph}</p>
                  ))}
                  {record.lang && record.lang !== lang && (
                    <p className="text-muted text-sm">{t("map.famous.bioLang")}</p>
                  )}
                </div>
              ) : (
                <p className="text-muted mt-2 text-sm">{t("figurePage.noBio")}</p>
              )}
            </section>

            {record?.works && record.works.length > 0 && (
              <section className="mt-8" aria-labelledby="oeuvres">
                <h2 id="oeuvres" className="font-heading text-accent text-xl">
                  {t("map.famous.works")}
                </h2>
                <ul className="mt-3 list-disc space-y-1 ps-6" data-testid="figure-page-works">
                  {record.works.map((work) => (
                    <li key={work}>
                      <cite>{work}</cite>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section className="mt-8" aria-labelledby="sources">
              <h2 id="sources" className="font-heading text-accent text-xl">
                {t("dynasty.sources")}
              </h2>
              <ul className="mt-3 list-disc space-y-1 ps-6 text-sm">
                {f.w && (
                  <li>
                    <a href={f.w} target="_blank" rel="noopener noreferrer" className="underline">
                      {t("dynasty.wikipedia")}
                    </a>
                  </li>
                )}
                <li>
                  <Link href="/sources" className="underline">
                    {t("dynasty.allSources")}
                  </Link>
                </li>
              </ul>
            </section>
          </article>

          {others.length > 0 && (
            <aside aria-labelledby="contemporains" data-testid="figure-page-contemporaries">
              <h2 id="contemporains" className="font-heading text-accent text-lg">
                {t("figurePage.contemporaries")}
              </h2>
              <ul className="mt-3 space-y-2">
                {others.map((other) => (
                  <li key={other.id}>
                    <Link
                      href={`/${atlas.slug}/figures/${other.id}`}
                      className={`${card} hover:border-accent block px-3 py-2`}
                    >
                      {other.n}
                      <span className="text-muted block text-xs">
                        {other.life[0] ?? "?"} – {other.life[1] ?? "?"}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </aside>
          )}
        </div>
      </main>
    </div>
  );
}
