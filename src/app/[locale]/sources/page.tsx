import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import type { Locale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SiteHeader } from "@/components/SiteHeader";
import { atlasCredits, type Lang } from "@/lib/credits";
import type { LayersData } from "@/lib/map-layers";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/sources">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "sources" });
  return { title: t("title") };
}

const ITEMS = ["cliopatria", "cshapes", "naturalEarth", "wikipedia", "commons", "code"] as const;

/** Données publiées de la carte, lues au build (page statique). */
const atlasFile = (name: string) =>
  JSON.parse(readFileSync(join(process.cwd(), "public", "atlas", "musulman", name), "utf8"));

/**
 * Attributions des données et licences (décision 0004), et crédits de chaque dynastie : les
 * fiches et l'infobulle de la carte renvoient ici au lieu de répéter ces mentions.
 */
export default async function SourcesPage({ params }: PageProps<"/[locale]/sources">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("sources");
  const credits = atlasCredits(
    atlasFile("polities.json"),
    atlasFile(`details.${locale}.json`),
    atlasFile(`panel.${locale}.json`),
    locale as Lang,
  );
  const { routes } = atlasFile(`layers.${locale}.json`) as LayersData;
  const media = (m: { author: string; license: string; page: string | null }) => {
    const label = `${m.author || t("unknownAuthor")}, ${m.license}`;
    return m.page ? (
      <a href={m.page} target="_blank" rel="noopener noreferrer" className="underline">
        {label}
      </a>
    ) : (
      label
    );
  };
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-5xl px-6 py-16">
        <h1 className="font-heading text-accent text-3xl">{t("title")}</h1>
        <p className="text-muted mt-4">{t("intro")}</p>
        <ul className="mt-8 list-disc space-y-3 ps-6">
          {ITEMS.map((key) => (
            <li key={key}>{t(key)}</li>
          ))}
        </ul>

        <h2 className="font-heading text-accent mt-14 text-2xl">{t("creditsTitle")}</h2>
        <p className="text-muted mt-3 text-sm">{t("creditsIntro")}</p>
        <p className="text-muted mt-2 text-sm">{t("reconstructed")}</p>
        <div className="mt-6 overflow-x-auto">
          <table data-testid="credits" className="w-full text-start text-sm">
            <thead className="text-muted border-line border-b text-xs">
              <tr>
                <th className="py-2 pe-4 text-start font-normal">{t("polity")}</th>
                <th className="py-2 pe-4 text-start font-normal">{t("text")}</th>
                <th className="py-2 pe-4 text-start font-normal">{t("image")}</th>
                <th className="py-2 text-start font-normal">{t("emblem")}</th>
              </tr>
            </thead>
            <tbody className="divide-line/60 divide-y">
              {credits.map((c) => (
                <tr key={c.slug} data-slug={c.slug} className="align-top">
                  <td className="py-2 pe-4">
                    <span className="text-text">
                      {c.name.charAt(0).toLocaleUpperCase(locale) + c.name.slice(1)}
                    </span>
                    {c.start !== null && (
                      <span className="text-muted block text-xs" dir="ltr">
                        {c.start} – {c.end ?? "…"}
                      </span>
                    )}
                  </td>
                  <td className="py-2 pe-4">
                    {c.text && (
                      <a
                        href={c.text.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-accent whitespace-nowrap underline"
                      >
                        {t("wikipediaIn", { lang: t(`langs.${c.text.lang}`) })}
                      </a>
                    )}
                  </td>
                  <td className="text-muted py-2 pe-4 text-xs">{c.image && media(c.image)}</td>
                  <td className="text-muted py-2 text-xs">
                    {c.emblem && (
                      <>
                        {media(c.emblem)}
                        {c.emblem.reconstructed && " *"}
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 className="font-heading text-accent mt-14 text-2xl">{t("routesTitle")}</h2>
        <p className="text-muted mt-3 text-sm">{t("routesIntro")}</p>
        <div className="mt-6 overflow-x-auto">
          <table data-testid="routes" className="w-full text-start text-sm">
            <thead className="text-muted border-line border-b text-xs">
              <tr>
                <th className="py-2 pe-4 text-start font-normal">{t("route")}</th>
                <th className="py-2 pe-4 text-start font-normal">{t("years")}</th>
                <th className="py-2 text-start font-normal">{t("works")}</th>
              </tr>
            </thead>
            <tbody className="divide-line/60 divide-y">
              {routes.map((r) => (
                <tr key={r.id} data-route={r.id} className="align-top">
                  <td className="text-text py-2 pe-4">{r.n}</td>
                  <td className="text-muted py-2 pe-4 text-xs whitespace-nowrap" dir="ltr">
                    {r.from} – {r.to}
                  </td>
                  <td className="text-muted py-2 text-xs">
                    <ul className="space-y-1">
                      {r.src.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </>
  );
}
