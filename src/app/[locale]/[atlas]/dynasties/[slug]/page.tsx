import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { Locale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { findAtlas } from "@/atlases/config";
import { SiteHeader } from "@/components/SiteHeader";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { hijriLabel } from "@/lib/calendar";
import { apogee, contemporaries, locateQuery, miniMap, monumentsOf } from "@/lib/dynasty-page";
import { figureIdOf } from "@/lib/figure-page";
import { maxYear } from "@/atlases/config";
import { hijriRange } from "@/lib/polity-details";
import {
  ENTITY_ATLASES,
  battles as allBattles,
  cities as allCities,
  details,
  figures as allFigures,
  monuments,
  neighbours,
  panels,
  polities,
  territories,
} from "../../data";

export const dynamicParams = false;

export function generateStaticParams() {
  return ENTITY_ATLASES.flatMap((atlas) =>
    Object.keys(polities(atlas)).map((slug) => ({ atlas, slug })),
  );
}

type Lang = "fr" | "en" | "ar";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/[atlas]/dynasties/[slug]">): Promise<Metadata> {
  const { locale, atlas, slug } = await params;
  const p = polities(atlas)[slug];
  if (!p) return {};
  const t = await getTranslations({ locale: locale as Locale });
  const summary = details(atlas, locale)[slug]?.summary;
  return {
    title: `${p.name[locale as Lang]} · ${t(`atlases.${atlas}.name`)}`,
    description: summary,
    alternates: {
      languages: Object.fromEntries(
        routing.locales.map((l) => [l, `/${l}/${atlas}/dynasties/${slug}`]),
      ),
    },
  };
}

const card = "border-line bg-surface rounded-lg border";

/** Page complète d'une dynastie (étape 4a, maquette 03), statique, tirée des données de la carte. */
export default async function DynastyPage({
  params,
}: PageProps<"/[locale]/[atlas]/dynasties/[slug]">) {
  const { locale, atlas: atlasSlug, slug } = await params;
  setRequestLocale(locale as Locale);
  const atlas = findAtlas(atlasSlug);
  const index = polities(atlasSlug);
  const p = index[slug];
  if (!atlas || !p) notFound();
  const lang = locale as Lang;
  const t = await getTranslations();
  const detail = details(atlasSlug, locale)[slug];
  const panel = panels(atlasSlug, locale)[slug];
  const shapes = territories(atlasSlug);
  const top = apogee(shapes, slug);
  const map = miniMap(shapes, slug, top ? neighbours(atlasSlug, top.properties.from) : []);
  const query = locateQuery(shapes, slug, p.start);
  const built = monumentsOf(monuments(atlasSlug, locale), shapes, slug);
  const others = contemporaries(index, slug, maxYear());
  const name = p.name[lang];
  const nativeName = lang !== "ar" && p.name.ar !== name ? p.name.ar : null;
  const y = (year: number) => String(year);
  const period =
    p.start === null
      ? null
      : p.end === null
        ? t("map.since", { start: y(p.start) })
        : t("map.dates", { start: y(p.start), end: y(p.end) });
  const hijri = p.start === null ? null : hijriRange(p.start, p.end);
  const hijriPeriod = !hijri
    ? null
    : hijri.end === null
      ? t("map.sinceHijri", { start: y(hijri.start) })
      : t("map.datesHijri", { start: y(hijri.start), end: y(hijri.end) });
  const mapHref = (q: string) => `/${atlas.slug}${q ? `?${q}` : ""}`;
  const rulers = detail?.rulers ?? [];
  const battles = panel?.battles ?? [];
  const figures = panel?.figures ?? [];
  const capitals = panel?.capitals ?? [];
  const battleIds = new Map(allBattles(atlasSlug, locale).map((b) => [`${b.n}|${b.y}`, b.id]));
  const cityIds = new Map(allCities(atlasSlug, locale).map((c) => [c.n, c.id]));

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
          <Link href={`/${atlas.slug}/dynasties`} className="hover:text-accent">
            {t("dynasty.dynasties")}
          </Link>
          <span aria-hidden className="mx-2">
            ›
          </span>
          <span aria-current="page" className="text-text">
            {name}
          </span>
        </nav>

        <div className="mt-6 grid gap-6 lg:grid-cols-[18rem_minmax(0,1fr)_15rem]">
          {/* Colonne d'identité : emblème, période, capitales, étendue, lien vers la carte. */}
          <aside className="space-y-4" data-testid="dynasty-identity">
            <div className={`${card} flex flex-col items-center p-5 text-center`}>
              {p.emblem && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={p.emblem.src}
                  alt={t("dynasty.emblemAlt", { name })}
                  className="h-24 w-24 rounded-full bg-[#efe9da] object-contain p-2"
                />
              )}
              <p className="font-heading text-accent mt-3 text-lg">{name}</p>
              {nativeName && (
                <p lang="ar" dir="rtl" className="text-muted">
                  {nativeName}
                </p>
              )}
            </div>
            <dl className={`${card} space-y-2 p-4 text-sm`}>
              {period && (
                <div>
                  <dt className="text-muted inline">{t("dynasty.period")} : </dt>
                  <dd className="inline" data-testid="dynasty-period">
                    {period}
                    {hijriPeriod && <span className="text-muted"> ({hijriPeriod})</span>}
                  </dd>
                </div>
              )}
              {capitals.length > 0 && (
                <div>
                  <dt className="text-muted inline">{t("dynasty.capitals")} : </dt>
                  <dd className="inline">
                    {capitals.map(([c, from, to], i) => (
                      <span key={`${c}-${from}`}>
                        {i > 0 && " · "}
                        {cityIds.has(c) ? (
                          <Link
                            href={`/${atlas.slug}/places/${cityIds.get(c)}`}
                            className="underline underline-offset-4"
                          >
                            {c}
                          </Link>
                        ) : (
                          c
                        )}
                        {from !== null &&
                          ` (${t("map.dates", { start: y(from), end: y(to ?? from) })})`}
                      </span>
                    ))}
                  </dd>
                </div>
              )}
              {rulers.length > 0 && (
                <div>
                  <dt className="text-muted inline">{t("dynasty.rulersCount")} : </dt>
                  <dd className="inline">{rulers.length}</dd>
                </div>
              )}
            </dl>
            <figure className={`${card} overflow-hidden`} data-testid="dynasty-minimap">
              {map ? (
                <svg
                  viewBox={map.viewBox}
                  role="img"
                  aria-label={t("dynasty.extentAlt", { name, start: y(map.from), end: y(map.to) })}
                  className="bg-bg block max-h-80 w-full"
                >
                  {map.others.map((d, i) => (
                    <path key={i} d={d} className="fill-muted/25 stroke-bg" strokeWidth={1} />
                  ))}
                  <path d={map.own} className="fill-accent stroke-text" strokeWidth={1.5} />
                </svg>
              ) : (
                <p className="text-muted p-4 text-sm">{t("dynasty.noShape")}</p>
              )}
              {map && (
                <figcaption className="text-muted px-3 py-2 text-xs">
                  {t("dynasty.extent", { start: y(map.from), end: y(map.to) })}
                </figcaption>
              )}
            </figure>
            <Link
              href={mapHref(query)}
              data-testid="dynasty-locate"
              className="bg-accent text-on-accent flex min-h-11 items-center justify-center rounded-md px-4 py-2 font-semibold hover:opacity-90"
            >
              {t("dynasty.locate")}
            </Link>
          </aside>

          {/* Corps : titre, résumé, souverains, batailles, figures, monuments, sources. */}
          <article className={`${card} min-w-0 p-5 md:p-8`}>
            <h1 className="font-heading text-accent text-3xl" data-testid="dynasty-title">
              {name}
              {nativeName && (
                <>
                  {" "}
                  <bdi lang="ar" className="text-text text-2xl">
                    ({nativeName})
                  </bdi>
                </>
              )}
            </h1>
            {period && (
              <p className="text-muted mt-1">
                {period}
                {hijriPeriod && ` · ${hijriPeriod}`}
              </p>
            )}
            {(panel?.intro ?? detail?.summary) && (
              <p className="mt-5 leading-relaxed" data-testid="dynasty-intro" lang={detail?.lang}>
                {panel?.intro ?? detail?.summary}
              </p>
            )}

            <section className="mt-8" aria-labelledby="souverains">
              <h2 id="souverains" className="font-heading text-accent text-xl">
                {t("dynasty.rulers")}
              </h2>
              {rulers.length === 0 ? (
                <p className="text-muted mt-2 text-sm">{t("dynasty.noRulers")}</p>
              ) : (
                <ol
                  className="border-line mt-3 space-y-2 border-s-2 ps-4"
                  data-testid="dynasty-rulers"
                >
                  {rulers.map(([ruler, from, to, ar]) => (
                    <li key={`${ruler}-${from}`} className="relative">
                      <span
                        aria-hidden
                        className="bg-accent absolute -start-[1.4rem] top-2 h-2 w-2 rounded-full"
                      />
                      <span className="text-accent font-semibold tabular-nums">
                        {from === to ? y(from) : t("map.dates", { start: y(from), end: y(to) })}
                      </span>{" "}
                      {ruler}
                      {ar && (
                        <>
                          {" · "}
                          <bdi lang="ar" className="text-muted">
                            {ar}
                          </bdi>
                        </>
                      )}
                    </li>
                  ))}
                </ol>
              )}
            </section>

            {battles.length > 0 && (
              <section className="mt-8" aria-labelledby="batailles">
                <h2 id="batailles" className="font-heading text-accent text-xl">
                  {t("dynasty.battles")}
                </h2>
                <ul className="mt-3 grid gap-3 sm:grid-cols-2" data-testid="dynasty-battles">
                  {battles.map(([battle, year, lon, lat, sides]) => (
                    <li key={`${battle}-${year}`} className="border-line rounded-md border p-3">
                      <Link
                        href={
                          battleIds.get(`${battle}|${year}`)
                            ? `/${atlas.slug}/battles/${battleIds.get(`${battle}|${year}`)}`
                            : mapHref(
                                lon === null || lat === null
                                  ? `annee=${year}`
                                  : `annee=${year}&z=7&c=${lon},${lat}`,
                              )
                        }
                        className="hover:text-accent font-semibold"
                      >
                        {battle}{" "}
                        <span className="text-muted font-normal">
                          ({y(year)}
                          {hijriLabel(year) && ` / ${hijriLabel(year)} H`})
                        </span>
                      </Link>
                      {sides && <p className="text-muted mt-1 text-sm">{sides}</p>}
                    </li>
                  ))}
                </ul>
                {panel && panel.battleCount > battles.length && (
                  <p className="text-muted mt-2 text-sm">
                    {t("dynasty.battlesMore", {
                      shown: battles.length,
                      count: panel.battleCount,
                    })}
                  </p>
                )}
              </section>
            )}

            {figures.length > 0 && (
              <section className="mt-8" aria-labelledby="figures">
                <h2 id="figures" className="font-heading text-accent text-xl">
                  {t("dynasty.figures")}
                </h2>
                <ul
                  className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3"
                  data-testid="dynasty-figures"
                >
                  {figures.map(([person, born, died, role, lon, lat]) => {
                    const year =
                      born !== null && died !== null
                        ? Math.round((born + died) / 2)
                        : (born ?? died);
                    const q =
                      year === null
                        ? ""
                        : lon === null || lat === null
                          ? `annee=${year}`
                          : `annee=${year}&z=6&c=${lon},${lat}`;
                    const figureId = figureIdOf(allFigures(atlasSlug, locale), person, born);
                    return (
                      <li key={person} className="border-line rounded-md border p-3">
                        <Link
                          href={figureId ? `/${atlas.slug}/figures/${figureId}` : mapHref(q)}
                          className="hover:text-accent font-semibold"
                        >
                          {person}
                        </Link>
                        <p className="text-muted text-sm">
                          {[
                            born !== null || died !== null
                              ? `${born === null ? "?" : y(born)} – ${died === null ? "?" : y(died)}`
                              : null,
                            role,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}

            {built.length > 0 && (
              <section className="mt-8" aria-labelledby="monuments">
                <h2 id="monuments" className="font-heading text-accent text-xl">
                  {t("dynasty.monuments")}
                </h2>
                <ul className="mt-3 flex flex-wrap gap-2" data-testid="dynasty-monuments">
                  {built.map((m) => (
                    <li key={m.id}>
                      <Link
                        href={mapHref(`annee=${m.y}&z=8&c=${m.at[0]},${m.at[1]}`)}
                        className="border-line hover:border-accent inline-block rounded-md border px-3 py-1.5"
                      >
                        {m.n} <span className="text-muted text-sm">({y(m.y)})</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section className="mt-8" aria-labelledby="sources">
              <h2 id="sources" className="font-heading text-accent text-xl">
                {t("dynasty.sources")}
              </h2>
              <ul className="mt-3 list-disc space-y-1 ps-6 text-sm" data-testid="dynasty-sources">
                {detail?.url && (
                  <li>
                    <a
                      href={detail.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline"
                    >
                      {t("dynasty.wikipedia")}
                    </a>
                  </li>
                )}
                {map && <li>{t("dynasty.cliopatria")}</li>}
                <li>
                  <Link href="/sources" className="underline">
                    {t("dynasty.allSources")}
                  </Link>
                </li>
              </ul>
            </section>
          </article>

          {/* Dynasties contemporaines (maquette 03 : graphe de relations). */}
          {others.length > 0 && (
            <aside aria-labelledby="contemporaines" data-testid="dynasty-contemporaries">
              <h2 id="contemporaines" className="font-heading text-accent text-lg">
                {t("dynasty.contemporaries")}
              </h2>
              <ul className="mt-3 space-y-2">
                {others.map((other) => (
                  <li key={other}>
                    <Link
                      href={`/${atlas.slug}/dynasties/${other}`}
                      className={`${card} hover:border-accent block px-3 py-2`}
                    >
                      {index[other]!.name[lang]}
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
