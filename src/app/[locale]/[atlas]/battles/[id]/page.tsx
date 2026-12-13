import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { Locale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { findAtlas } from "@/atlases/config";
import { Breadcrumb } from "@/components/Breadcrumb";
import { EntityImage } from "@/components/EntityImage";
import { SiteHeader } from "@/components/SiteHeader";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { hijriLabel } from "@/lib/calendar";
import { nearby, ruledAt } from "@/lib/place-page";
import { ENTITY_ATLASES, battles, images, polities, territories } from "../../data";

export const dynamicParams = false;

export function generateStaticParams() {
  return ENTITY_ATLASES.flatMap((atlas) =>
    battles(atlas, routing.defaultLocale).map((b) => ({ atlas, id: b.id })),
  );
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/[atlas]/battles/[id]">): Promise<Metadata> {
  const { locale, atlas, id } = await params;
  const b = battles(atlas, locale).find((x) => x.id === id);
  if (!b) return {};
  const t = await getTranslations({ locale: locale as Locale });
  return {
    title: `${b.n} (${b.y}) · ${t(`atlases.${atlas}.name`)}`,
    description: [b.n, String(b.y), b.sides, b.place].filter(Boolean).join(" · "),
    alternates: {
      languages: Object.fromEntries(
        routing.locales.map((l) => [l, `/${l}/${atlas}/battles/${id}`]),
      ),
    },
  };
}

const card = "border-line bg-surface rounded-lg border";

/** Page d'une bataille ou d'un siège (étape 4c). */
export default async function BattlePage({ params }: PageProps<"/[locale]/[atlas]/battles/[id]">) {
  const { locale, atlas: atlasSlug, id } = await params;
  setRequestLocale(locale as Locale);
  const atlas = findAtlas(atlasSlug);
  const all = battles(atlasSlug, locale);
  const b = all.find((x) => x.id === id);
  if (!atlas || !b) notFound();
  const t = await getTranslations();
  const lang = locale as "fr" | "en" | "ar";
  const index = polities(atlasSlug);
  const holder = ruledAt(territories(atlasSlug), b.at, b.y);
  const near = nearby(all, b.at, 50)
    .filter((x) => x.id !== b.id)
    .slice(0, 10);
  const hijri = hijriLabel(b.y);

  return (
    <div data-theme={atlas.theme} className="bg-bg text-text min-h-[calc(100vh-3.5rem)]">
      <SiteHeader atlas={atlas.slug} />
      <main className="mx-auto max-w-6xl px-4 py-6 md:px-6">
        <Breadcrumb
          items={[
            { href: `/${atlas.slug}`, label: t(`atlases.${atlas.slug}.name`) },
            { href: `/${atlas.slug}/battles`, label: t("placePage.battles") },
            { label: b.n },
          ]}
        />
        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_16rem]">
          <article className={`${card} min-w-0 p-5 md:p-8`}>
            <p className="text-accent text-xs font-semibold tracking-wide uppercase">
              {t(`map.layers.kinds.${b.k}`)}
            </p>
            <h1 className="font-heading text-accent text-3xl" data-testid="battle-title">
              {b.n}
            </h1>
            <div className="mt-5">
              <EntityImage image={images(atlasSlug)[b.id]} name={b.n} variant="banner" />
            </div>
            <dl className="mt-5 space-y-2" data-testid="battle-facts">
              <div>
                <dt className="text-muted inline">{t("placePage.year")} : </dt>
                <dd className="inline" data-testid="battle-year">
                  {hijri ? t("map.layers.yearHijri", { year: String(b.y), hijri }) : String(b.y)}
                </dd>
              </div>
              {b.sides && (
                <div>
                  <dt className="text-muted inline">{t("map.layers.sides")} </dt>
                  <dd className="inline">{b.sides}</dd>
                </div>
              )}
              {b.place && (
                <div>
                  <dt className="text-muted inline">{t("placePage.place")} : </dt>
                  <dd className="inline">{b.place}</dd>
                </div>
              )}
              <div>
                <dt className="text-muted inline">{t("placePage.ruledBy")} : </dt>
                <dd className="inline" data-testid="battle-ruler">
                  {holder && index[holder] ? (
                    <Link
                      href={`/${atlas.slug}/dynasties/${holder}`}
                      className="text-accent underline underline-offset-4"
                    >
                      {index[holder].name[lang]}
                    </Link>
                  ) : (
                    <span className="text-muted">{t("placePage.ruledNone")}</span>
                  )}
                </dd>
              </div>
            </dl>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href={`/${atlas.slug}?annee=${b.y}&z=7&c=${b.at[0]},${b.at[1]}`}
                data-testid="battle-locate"
                className="bg-accent text-on-accent inline-flex min-h-11 items-center rounded-md px-4 py-2 font-semibold hover:opacity-90"
              >
                {t("dynasty.locate")}
              </Link>
              {b.w && (
                <a
                  href={b.w}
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
            <aside aria-labelledby="proches" data-testid="battle-nearby">
              <h2 id="proches" className="font-heading text-accent text-lg">
                {t("placePage.battlesNear")}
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
