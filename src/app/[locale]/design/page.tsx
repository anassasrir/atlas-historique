import type { Metadata } from "next";
import type { Locale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense, type ReactNode } from "react";
import { ATLASES, REGION_ENTRIES } from "@/atlases/config";
import { AtlasCard } from "@/components/AtlasCard";
import { AtlasRow } from "@/components/AtlasRow";
import { AtlasTitle } from "@/components/AtlasTitle";
import { Breadcrumb } from "@/components/Breadcrumb";
import { EntityImage } from "@/components/EntityImage";
import { HomeButton } from "@/components/HomeButton";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { MonumentChip } from "@/components/MonumentChip";
import { PortalMap } from "@/components/PortalMap";
import { PortraitStrip } from "@/components/Portraits";
import { WorkCard } from "@/components/WorkCard";
import { PageLayout } from "@/components/ui/PageLayout";
import { PageTitle, SectionTitle } from "@/components/ui/PageTitle";
import { card, PAGE_WIDTHS, primaryButton } from "@/components/ui/styles";
import { portraitsOf } from "@/lib/portraits";
import { contrast } from "@/theme/color";
import { HEADINGS, THEME_IDS, THEMES, type CssToken, type Theme } from "@/theme/themes";
import { figures, images, monuments, works } from "../[atlas]/data";

export const metadata: Metadata = { robots: { index: false, follow: false } };

const PAIRS: ReadonlyArray<readonly [CssToken, CssToken]> = [
  ["text", "bg"],
  ["muted", "bg"],
  ["accent", "bg"],
  ["text", "surface"],
  ["muted", "surface"],
  ["onAccent", "accent"],
];

/** Sections du catalogue, dans l'ordre du sommaire (ancres). */
const SECTIONS = [
  "identity",
  "header",
  "layout",
  "titles",
  "cards",
  "images",
  "atlasCard",
  "portalMap",
  "themes",
  "typography",
] as const;

/** Un exemple du catalogue : nom du composant, fichier source, rendu réel. */
function Specimen({ name, file, children }: { name: string; file: string; children: ReactNode }) {
  return (
    <figure className={`${card} mt-4 overflow-hidden`} data-testid="design-specimen">
      <div className="p-5">{children}</div>
      <figcaption className="border-line text-muted flex flex-wrap justify-between gap-2 border-t px-5 py-2 text-xs">
        <code className="text-accent">{name}</code>
        <code dir="ltr">{file}</code>
      </figcaption>
    </figure>
  );
}

/**
 * Système de design (UI-05) : catalogue vivant des composants communs, rendus avec les vrais
 * composants (gabarit, titres, cartes, images, carte d'atlas), puis palettes, contrastes et
 * typographie. Toute évolution d'un composant se voit ici avant d'être vue dans les pages.
 */
export default async function DesignPage({ params }: PageProps<"/[locale]/design">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("design");
  const ta = await getTranslations("atlases");
  const monument = monuments("musulman", locale).find((m) => m.id.includes("koutoubia"));
  const pictures = images("musulman");
  const portraits = portraitsOf(
    "empire-azteque",
    figures("ameriques", locale),
    images("ameriques"),
    `/${locale}/ameriques`,
  );
  const work = works("ameriques", locale)["colombie"]?.find((w) => w.image && w.authors[0]?.figure);
  const openAtlas = ATLASES.find((a) => a.status !== "coming_soon") ?? ATLASES[0]!;

  return (
    <PageLayout breadcrumb={[{ href: "/", label: t("home") }, { label: t("title") }]}>
      <PageTitle className="mt-4" kicker={t("kicker")} intro={t("intro")}>
        {t("title")}
      </PageTitle>

      <nav aria-label={t("toc")} className="mt-6">
        <ul className="flex flex-wrap gap-2 text-sm">
          {SECTIONS.map((id) => (
            <li key={id}>
              <a href={`#${id}`} className={`${card} hover:border-accent block px-3 py-1`}>
                {t(`sections.${id}`)}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <section id="identity" className="mt-12">
        <SectionTitle>{t("sections.identity")}</SectionTitle>
        <p className="text-muted mt-2">{t("identityText")}</p>
        <div className="grid gap-x-4 md:grid-cols-2">
          {ATLASES.map(({ slug, theme }) => (
            <div key={slug} data-theme={theme} data-testid={`design-identity-${slug}`}>
              <Specimen name="AtlasTitle" file={`${HEADINGS[theme].family} · src/theme/themes.ts`}>
                <AtlasTitle atlas={slug} size="lg" />
                <p className="font-heading text-text mt-4 text-xl">{ta(`${slug}.tagline`)}</p>
              </Specimen>
            </div>
          ))}
        </div>
      </section>

      <section id="header" className="mt-12">
        <SectionTitle>{t("sections.header")}</SectionTitle>
        <div className="grid gap-x-4 md:grid-cols-2">
          <Specimen name="HomeButton" file="src/components/HomeButton.tsx">
            <div className="flex">
              <HomeButton />
            </div>
          </Specimen>
          <Specimen name="LanguageSwitcher" file="src/components/LanguageSwitcher.tsx">
            <div className="flex">
              <Suspense>
                <LanguageSwitcher />
              </Suspense>
            </div>
          </Specimen>
        </div>
        <Specimen name="primaryButton" file="src/components/ui/styles.ts">
          <a href="#header" className={primaryButton}>
            {t("sample.button")}
          </a>
        </Specimen>
      </section>

      <section id="layout" className="mt-12">
        <SectionTitle>{t("sections.layout")}</SectionTitle>
        <p className="text-muted mt-2">{t("layoutText")}</p>
        <Specimen name="PageLayout · width" file="src/components/ui/PageLayout.tsx">
          <div className="space-y-2 text-sm">
            {(Object.keys(PAGE_WIDTHS) as (keyof typeof PAGE_WIDTHS)[]).map((w) => (
              <div
                key={w}
                className={`${PAGE_WIDTHS[w]} border-accent/60 bg-bg rounded border border-dashed px-3 py-2`}
              >
                <code className="text-accent">{w}</code> — {t(`widths.${w}`)}
              </div>
            ))}
          </div>
        </Specimen>
        <Specimen name="Breadcrumb" file="src/components/Breadcrumb.tsx">
          <Breadcrumb
            items={[
              { href: "/musulman", label: ta("musulman.name") },
              { href: "/musulman/dynasties", label: t("sample.crumb") },
              { label: t("sample.current") },
            ]}
          />
        </Specimen>
      </section>

      <section id="titles" className="mt-12">
        <SectionTitle>{t("sections.titles")}</SectionTitle>
        <Specimen name="PageTitle" file="src/components/ui/PageTitle.tsx">
          <PageTitle as="p" kicker={t("sample.kicker")} intro={t("sample.intro")}>
            {t("sample.current")}
          </PageTitle>
        </Specimen>
        <Specimen name="SectionTitle · size" file="src/components/ui/PageTitle.tsx">
          <SectionTitle>{t("sample.section")}</SectionTitle>
          <SectionTitle size="sm" className="mt-3">
            {t("sample.sectionSmall")}
          </SectionTitle>
        </Specimen>
      </section>

      <section id="cards" className="mt-12">
        <SectionTitle>{t("sections.cards")}</SectionTitle>
        <Specimen name="card" file="src/components/ui/styles.ts">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className={`${card} p-4 text-sm`}>{t("sample.card")}</div>
            <a href="#cards" className={`${card} hover:border-accent block p-4 text-sm`}>
              {t("sample.cardLink")}
            </a>
          </div>
        </Specimen>
        {monument && (
          <Specimen name="MonumentChip" file="src/components/MonumentChip.tsx">
            <MonumentChip monument={monument} image={pictures[monument.id]} href="#cards" />
          </Specimen>
        )}
        {work && (
          <Specimen name="WorkCard" file="src/components/WorkCard.tsx">
            <div className="max-w-sm">
              <WorkCard work={work} atlas="ameriques" />
            </div>
          </Specimen>
        )}
      </section>

      <section id="images" className="mt-12">
        <SectionTitle>{t("sections.images")}</SectionTitle>
        <p className="text-muted mt-2">{t("imagesText")}</p>
        <div className="grid gap-4 md:grid-cols-2">
          <Specimen name="EntityImage · portrait" file="src/components/EntityImage.tsx">
            <div className="mx-auto max-w-56">
              <EntityImage
                image={pictures["ibn-khaldoun"]}
                name="Ibn Khaldoun"
                variant="portrait"
              />
            </div>
          </Specimen>
          <Specimen name="EntityImage · sans image" file="src/components/EntityImage.tsx">
            <div className="mx-auto max-w-56">
              <EntityImage image={undefined} name="" variant="portrait" atlas="musulman" />
            </div>
          </Specimen>
        </div>
        <Specimen name="PortraitStrip" file="src/components/Portraits.tsx">
          <PortraitStrip items={portraits} />
        </Specimen>
      </section>

      <section id="atlasCard" className="mt-12">
        <SectionTitle>{t("sections.atlasCard")}</SectionTitle>
        <div className="max-w-sm">
          <Specimen name="AtlasCard" file="src/components/AtlasCard.tsx">
            <AtlasCard atlas={openAtlas} />
          </Specimen>
        </div>
        <div className="mt-6 max-w-sm">
          <Specimen name="AtlasRow" file="src/components/AtlasRow.tsx">
            <ul className="grid gap-2">
              {[REGION_ENTRIES[0]!, REGION_ENTRIES.at(-1)!].map((entry) => (
                <li key={entry.slug}>
                  <AtlasRow entry={entry} />
                </li>
              ))}
            </ul>
          </Specimen>
        </div>
      </section>

      <section id="portalMap" className="mt-12">
        <SectionTitle>{t("sections.portalMap")}</SectionTitle>
        <Specimen name="PortalMap" file="src/components/PortalMap.tsx">
          <div className="hidden h-[34rem] md:flex">
            <PortalMap />
          </div>
          <p className="text-muted text-sm md:hidden">{t("portalMapMobile")}</p>
        </Specimen>
      </section>

      <section id="themes" className="mt-12">
        <SectionTitle>{t("sections.themes")}</SectionTitle>
        <div className="mt-4 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {THEME_IDS.map((id) => (
            <section
              key={id}
              data-theme={id}
              className="border-line bg-bg text-text rounded-lg border p-5"
            >
              <h3 className="font-heading text-accent text-xl">{id}</h3>
              <p className="text-muted text-xs">{HEADINGS[id].family}</p>
              <div className="mt-4 grid grid-cols-7 gap-1">
                {(Object.entries(THEMES[id] as Theme) as [keyof Theme, string][]).map(
                  ([key, value]) => (
                    <div key={key} className="text-muted text-center text-[10px]">
                      {/* Pastille : la couleur est une donnée affichée, pas un style (UI-01). */}
                      <div
                        className="border-line h-10 rounded border"
                        style={{ background: value }}
                      />
                      {key}
                    </div>
                  ),
                )}
              </div>
              <h4 className="text-muted mt-4 text-sm">{t("contrast")}</h4>
              <ul className="mt-1 space-y-1 text-sm">
                {PAIRS.map(([fg, bg]) => {
                  const theme: Theme = THEMES[id];
                  const ratio = contrast(theme[fg], theme[bg]);
                  return (
                    <li key={`${fg}-${bg}`} className="flex justify-between">
                      <span>
                        {fg} / {bg}
                      </span>
                      <span className={ratio >= 4.5 ? "text-text" : "text-accent"}>
                        {ratio.toFixed(2)} {ratio >= 4.5 ? "AA" : "✗"}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      </section>

      <section id="typography" className="mt-12">
        <SectionTitle>{t("sections.typography")}</SectionTitle>
        <p className="font-heading mt-4 text-3xl">{t("headingSample")}</p>
        <p className="font-body mt-2 text-lg">{t("bodySample")}</p>
      </section>
    </PageLayout>
  );
}
