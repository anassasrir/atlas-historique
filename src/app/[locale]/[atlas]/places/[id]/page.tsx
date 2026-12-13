import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { Locale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { findAtlas } from "@/atlases/config";
import { Breadcrumb } from "@/components/Breadcrumb";
import { EntityImage } from "@/components/EntityImage";
import { MonumentChip } from "@/components/MonumentChip";
import { SiteHeader } from "@/components/SiteHeader";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { holders, nearby } from "@/lib/place-page";
import {
  ENTITY_ATLASES,
  battles,
  cities,
  figures,
  images,
  monuments,
  polities,
  territories,
} from "../../data";

export const dynamicParams = false;

export function generateStaticParams() {
  return ENTITY_ATLASES.flatMap((atlas) =>
    cities(atlas, routing.defaultLocale).map((c) => ({ atlas, id: c.id })),
  );
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/[atlas]/places/[id]">): Promise<Metadata> {
  const { locale, atlas, id } = await params;
  const c = cities(atlas, locale).find((x) => x.id === id);
  if (!c) return {};
  const t = await getTranslations({ locale: locale as Locale });
  return {
    title: `${c.n} · ${t(`atlases.${atlas}.name`)}`,
    alternates: {
      languages: Object.fromEntries(routing.locales.map((l) => [l, `/${l}/${atlas}/places/${id}`])),
    },
  };
}

const card = "border-line bg-surface rounded-lg border";

/** Page d'une ville (étape 4c) : capitale de quelles dynasties, succession des pouvoirs, alentours. */
export default async function PlacePage({ params }: PageProps<"/[locale]/[atlas]/places/[id]">) {
  const { locale, atlas: atlasSlug, id } = await params;
  setRequestLocale(locale as Locale);
  const atlas = findAtlas(atlasSlug);
  const c = cities(atlasSlug, locale).find((x) => x.id === id);
  if (!atlas || !c) notFound();
  const t = await getTranslations();
  const lang = locale as "fr" | "en" | "ar";
  const index = polities(atlasSlug);
  const nameOf = (slug: string) => index[slug]?.name[lang] ?? slug;
  const dates = (from: number, to: number) =>
    from === to ? String(from) : t("map.dates", { start: String(from), end: String(to) });
  const timeline = holders(territories(atlasSlug), c.at);
  const near = nearby(battles(atlasSlug, locale), c.at, 50)
    .sort((a, b) => a.y - b.y)
    .slice(0, 12);
  const built = nearby(monuments(atlasSlug, locale), c.at, 30);
  const people = figures(atlasSlug, locale)
    .filter((f) => f.p === c.n)
    .sort((a, b) => b.r - a.r)
    .slice(0, 12);
  const first = c.c.length > 0 ? Math.min(...c.c.map(([, from]) => from)) : null;
  const dynastyLink = (slug: string) =>
    index[slug] ? (
      <Link
        href={`/${atlas.slug}/dynasties/${slug}`}
        className="text-accent underline underline-offset-4"
      >
        {nameOf(slug)}
      </Link>
    ) : (
      nameOf(slug)
    );

  return (
    <div data-theme={atlas.theme} className="bg-bg text-text min-h-[calc(100vh-3.5rem)]">
      <SiteHeader atlas={atlas.slug} />
      <main className="mx-auto max-w-6xl px-4 py-6 md:px-6">
        <Breadcrumb
          items={[
            { href: `/${atlas.slug}`, label: t(`atlases.${atlas.slug}.name`) },
            { href: `/${atlas.slug}/places`, label: t("placePage.cities") },
            { label: c.n },
          ]}
        />
        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_16rem]">
          <article className={`${card} min-w-0 p-5 md:p-8`}>
            <h1 className="font-heading text-accent text-3xl" data-testid="place-title">
              {c.n}
            </h1>
            <div className="mt-5">
              <EntityImage image={images(atlasSlug)[c.id]} name={c.n} variant="banner" />
            </div>
            {c.c.length > 0 && (
              <section className="mt-5" aria-labelledby="capitale">
                <h2 id="capitale" className="font-heading text-accent text-xl">
                  {t("placePage.capitalOf")}
                </h2>
                <ul className="mt-2 space-y-1" data-testid="place-capital">
                  {c.c.map(([slug, from, to]) => (
                    <li key={`${slug}-${from}`}>
                      {dynastyLink(slug)} <span className="text-muted">({dates(from, to)})</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {timeline.length > 0 && (
              <section className="mt-8" aria-labelledby="pouvoirs">
                <h2 id="pouvoirs" className="font-heading text-accent text-xl">
                  {t("placePage.holders")}
                </h2>
                <ol
                  className="border-line mt-3 space-y-1.5 border-s-2 ps-4"
                  data-testid="place-holders"
                >
                  {timeline.map(([slug, from, to]) => (
                    <li key={`${slug}-${from}`}>
                      <span className="text-accent font-semibold tabular-nums">
                        {dates(from, to)}
                      </span>{" "}
                      {dynastyLink(slug)}
                    </li>
                  ))}
                </ol>
                <p className="text-muted mt-2 text-xs">{t("placePage.holdersNote")}</p>
              </section>
            )}
            {built.length > 0 && (
              <section className="mt-8" aria-labelledby="monuments">
                <h2 id="monuments" className="font-heading text-accent text-xl">
                  {t("placePage.monuments")}
                </h2>
                <ul className="mt-3 flex flex-wrap gap-2" data-testid="place-monuments">
                  {built.map((m) => (
                    <li key={m.id}>
                      <MonumentChip monument={m} image={images(atlasSlug)[m.id]} />
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {people.length > 0 && (
              <section className="mt-8" aria-labelledby="personnages">
                <h2 id="personnages" className="font-heading text-accent text-xl">
                  {t("placePage.figures")}
                </h2>
                <ul className="mt-3 flex flex-wrap gap-2" data-testid="place-figures">
                  {people.map((f) => (
                    <li key={f.id}>
                      <Link
                        href={`/${atlas.slug}/figures/${f.id}`}
                        className="border-line hover:border-accent inline-block rounded-md border px-3 py-1.5"
                      >
                        {f.n}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={`/${atlas.slug}?${first === null ? "" : `annee=${first}&`}z=8&c=${c.at[0]},${c.at[1]}`}
                data-testid="place-locate"
                className="bg-accent text-on-accent inline-flex min-h-11 items-center rounded-md px-4 py-2 font-semibold hover:opacity-90"
              >
                {t("dynasty.locate")}
              </Link>
              {c.w && (
                <a
                  href={c.w}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="border-line hover:border-accent inline-flex min-h-11 items-center rounded-md border px-4 py-2"
                >
                  {t("placePage.article")}
                </a>
              )}
            </div>
          </article>
          {near.length > 0 && (
            <aside aria-labelledby="batailles" data-testid="place-battles">
              <h2 id="batailles" className="font-heading text-accent text-lg">
                {t("placePage.battlesAround")}
              </h2>
              <ul className="mt-3 space-y-2">
                {near.map((x) => (
                  <li key={x.id}>
                    <Link
                      href={`/${atlas.slug}/battles/${x.id}`}
                      className={`${card} hover:border-accent block px-3 py-2`}
                    >
                      {x.n}
                      <span className="text-muted block text-xs">{String(x.y)}</span>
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
