import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { Locale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { findAtlas, usesHijri } from "@/atlases/config";
import { MonumentChip } from "@/components/MonumentChip";
import { Breadcrumb } from "@/components/Breadcrumb";
import { PortraitStrip } from "@/components/Portraits";
import { SectionNav } from "@/components/SectionNav";
import { WorkCard } from "@/components/WorkCard";
import { PageLayout } from "@/components/ui/PageLayout";
import { PageTitle, SectionTitle } from "@/components/ui/PageTitle";
import { card, primaryButton } from "@/components/ui/styles";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { hijriLabel } from "@/lib/calendar";
import { apogee, contemporaries, locateQuery, miniMap, monumentsOf } from "@/lib/dynasty-page";
import { figureIdOf } from "@/lib/figure-page";
import { maxYear } from "@/atlases/config";
import { lifeText } from "@/lib/life";
import { hijriRange } from "@/lib/polity-details";
import { figuresByDomain } from "@/lib/polity-panel";
import { portraitsOf } from "@/lib/portraits";
import { worksByKind } from "@/lib/works";
import { yearText } from "@/lib/year-label";
import {
  ENTITY_ATLASES,
  battles as allBattles,
  cities as allCities,
  details,
  figures as allFigures,
  images,
  monuments,
  neighbours,
  panels,
  polities,
  territories,
  works,
  zones,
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
  const query = locateQuery(top ? shapes : zones(atlasSlug), slug, p.start);
  const built = monumentsOf(monuments(atlasSlug, locale), shapes, slug);
  const others = contemporaries(index, slug, maxYear());
  const name = p.name[lang];
  const y = (year: number) => yearText(year, locale);
  const period =
    p.start === null
      ? null
      : p.end === null
        ? t("map.since", { start: y(p.start) })
        : t("map.dates", { start: y(p.start), end: y(p.end) });
  const hijri = p.start === null || !usesHijri(atlasSlug) ? null : hijriRange(p.start, p.end);
  const hijriPeriod = !hijri
    ? null
    : hijri.end === null
      ? t("map.sinceHijri", { start: y(hijri.start) })
      : t("map.datesHijri", { start: y(hijri.start), end: y(hijri.end) });
  const mapHref = (q: string) => `/${atlas.slug}${q ? `?${q}` : ""}`;
  const portraits = portraitsOf(
    slug,
    allFigures(atlasSlug, locale),
    images(atlasSlug),
    `/${locale}/${atlas.slug}`,
  );
  const rulers = detail?.rulers ?? [];
  const battles = panel?.battles ?? [];
  const figures = panel?.figures ?? [];
  const groups = figuresByDomain(figures);
  const culture = worksByKind(works(atlasSlug, locale)[slug] ?? []);
  const capitals = panel?.capitals ?? [];
  const battleIds = new Map(allBattles(atlasSlug, locale).map((b) => [`${b.n}|${b.y}`, b.id]));
  const cityIds = new Map(allCities(atlasSlug, locale).map((c) => [c.n, c.id]));

  return (
    <PageLayout atlas={atlas.slug} theme={atlas.theme} width="wide">
      <Breadcrumb
        items={[
          { href: `/${atlas.slug}`, label: t(`atlases.${atlas.slug}.name`) },
          { href: `/${atlas.slug}/dynasties`, label: t("dynasty.dynasties") },
          { label: name },
        ]}
      />

      <div className="mt-6 grid gap-6 lg:grid-cols-[18rem_minmax(0,1fr)_15rem]">
        {/* Colonne d'identité : emblème, période, capitales, étendue, lien vers la carte. */}
        <aside className="space-y-4 max-lg:order-2" data-testid="dynasty-identity">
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
          </div>
          {/* Un peuple sans dates, capitales ni souverains n'a pas de case vide. */}
          <dl className={`${card} space-y-2 p-4 text-sm empty:hidden`}>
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
                        ` (${
                          to === null
                            ? t("map.since", { start: y(from) })
                            : from === to
                              ? y(from)
                              : t("map.dates", { start: y(from), end: y(to) })
                        })`}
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
                {map.from === map.to
                  ? t("dynasty.extentYear", { year: y(map.from) })
                  : t("dynasty.extent", { start: y(map.from), end: y(map.to) })}
              </figcaption>
            )}
          </figure>
          <Link
            href={mapHref(query)}
            data-testid="dynasty-locate"
            className={`${primaryButton} w-full`}
          >
            {t("dynasty.locate")}
          </Link>
        </aside>

        {/* Corps : titre, résumé, souverains, batailles, figures, monuments, sources. */}
        <article className={`${card} min-w-0 p-4 max-lg:order-1 md:p-8`}>
          <PageTitle testId="dynasty-title">{name}</PageTitle>
          {period && (
            <p className="text-muted mt-1">
              {period}
              {hijriPeriod && ` · ${hijriPeriod}`}
            </p>
          )}
          {/* Téléphone : la colonne d'identité passe après l'article ; la carte reste à portée. */}
          <Link
            href={mapHref(query)}
            data-testid="dynasty-locate-top"
            className={`${primaryButton} mt-4 w-full lg:hidden`}
          >
            {t("dynasty.locate")}
          </Link>
          <SectionNav
            label={t("dynasty.onThisPage")}
            items={[
              ...(portraits.length > 0
                ? [{ id: "portraits", label: t("map.panel.portraits") }]
                : []),
              { id: "souverains", label: t("dynasty.rulers") },
              ...(battles.length > 0 ? [{ id: "batailles", label: t("map.panel.battles") }] : []),
              ...(figures.length > 0 ? [{ id: "figures", label: t("map.panel.peopleShort") }] : []),
              ...(culture.length > 0 ? [{ id: "culture", label: t("works.title") }] : []),
              ...(built.length > 0
                ? [{ id: "monuments", label: t("dynasty.monumentsShort") }]
                : []),
              { id: "sources", label: t("dynasty.sourcesShort") },
            ]}
          />
          {(panel?.intro ?? detail?.summary) && (
            <p className="mt-5 leading-relaxed" data-testid="dynasty-intro" lang={detail?.lang}>
              {panel?.intro ?? detail?.summary}
            </p>
          )}

          {portraits.length > 0 && (
            <section className="mt-8" aria-labelledby="portraits">
              <SectionTitle id="portraits">{t("map.panel.portraits")}</SectionTitle>
              <div className="mt-3">
                <PortraitStrip items={portraits} />
              </div>
            </section>
          )}

          <section className="mt-8" aria-labelledby="souverains">
            <SectionTitle id="souverains">{t("dynasty.rulers")}</SectionTitle>
            {rulers.length === 0 ? (
              <p className="text-muted mt-2 text-sm">{t("dynasty.noRulers")}</p>
            ) : (
              <ol
                className="border-line mt-3 space-y-2 border-s-2 ps-4"
                data-testid="dynasty-rulers"
              >
                {rulers.map(([ruler, from, to]) => (
                  <li key={`${ruler}-${from}`} className="relative">
                    <span
                      aria-hidden
                      className="bg-accent absolute -start-[1.4rem] top-2 h-2 w-2 rounded-full"
                    />
                    <span className="text-accent font-semibold tabular-nums">
                      {from === to ? y(from) : t("map.dates", { start: y(from), end: y(to) })}
                    </span>{" "}
                    {ruler}
                  </li>
                ))}
              </ol>
            )}
          </section>

          {battles.length > 0 && (
            <section className="mt-8" aria-labelledby="batailles">
              <SectionTitle id="batailles">{t("dynasty.battles")}</SectionTitle>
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
                        {usesHijri(atlasSlug) && hijriLabel(year) && ` / ${hijriLabel(year)} H`})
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
              <SectionTitle id="figures">{t("dynasty.figures")}</SectionTitle>
              <div className="mt-3 space-y-4" data-testid="dynasty-figures">
                {groups.map(([domain, people]) => (
                  <div key={domain ?? "autres"} data-domain={domain ?? undefined}>
                    {groups.length > 1 && (
                      <h3 className="text-accent mb-2 text-sm font-semibold">
                        {domain ? t(`map.famous.domains.${domain}`) : t("dynasty.otherFigures")}
                      </h3>
                    )}
                    <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                      {people.map(([person, born, died, role, lon, lat, famous]) => {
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
                        const figureId =
                          famous ?? figureIdOf(allFigures(atlasSlug, locale), person, born);
                        return (
                          <li
                            key={`${person}-${born}`}
                            className="border-line rounded-md border p-3"
                          >
                            <Link
                              href={figureId ? `/${atlas.slug}/figures/${figureId}` : mapHref(q)}
                              className="hover:text-accent font-semibold"
                            >
                              {person}
                            </Link>
                            {(born !== null || died !== null) && (
                              <p className="text-muted text-sm">
                                <bdi dir="ltr">
                                  {lifeText([born, died], (y) => yearText(y, locale))}
                                </bdi>
                              </p>
                            )}
                            {role && <p className="text-muted text-sm">{role}</p>}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )}

          {culture.length > 0 && (
            <section className="mt-8" aria-labelledby="culture">
              <SectionTitle id="culture">{t("works.title")}</SectionTitle>
              <p className="text-muted mt-1 text-sm">{t("works.intro")}</p>
              <div className="mt-3 space-y-4" data-testid="dynasty-culture">
                {culture.map(([kind, list]) => (
                  <div key={kind} data-kind={kind}>
                    <h3 className="text-accent mb-2 text-sm font-semibold">
                      {t(`works.kinds.${kind}`)}
                    </h3>
                    <ul className="grid gap-3 sm:grid-cols-2">
                      {list.map((work) => (
                        <li key={work.id}>
                          <WorkCard work={work} atlas={atlas.slug} />
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )}

          {built.length > 0 && (
            <section className="mt-8" aria-labelledby="monuments">
              <SectionTitle id="monuments">{t("dynasty.monuments")}</SectionTitle>
              <ul className="mt-3 flex flex-wrap gap-2" data-testid="dynasty-monuments">
                {built.map((m) => (
                  <li key={m.id}>
                    <MonumentChip
                      monument={m}
                      image={images(atlasSlug)[m.id]}
                      href={mapHref(`annee=${m.y}&z=8&c=${m.at[0]},${m.at[1]}`)}
                    />
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="mt-8" aria-labelledby="sources">
            <SectionTitle id="sources">{t("dynasty.sources")}</SectionTitle>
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
          <aside
            aria-labelledby="contemporaines"
            data-testid="dynasty-contemporaries"
            className="max-lg:order-3"
          >
            <SectionTitle id="contemporaines" size="sm">
              {t("dynasty.contemporaries")}
            </SectionTitle>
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
    </PageLayout>
  );
}
