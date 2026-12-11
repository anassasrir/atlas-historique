import type { Metadata } from "next";
import type { Locale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SiteHeader } from "@/components/SiteHeader";
import { contrast } from "@/theme/color";
import { THEME_IDS, THEMES, type CssToken, type Theme } from "@/theme/themes";

export const metadata: Metadata = { robots: { index: false, follow: false } };

const PAIRS: ReadonlyArray<readonly [CssToken, CssToken]> = [
  ["text", "bg"],
  ["muted", "bg"],
  ["accent", "bg"],
  ["text", "surface"],
  ["muted", "surface"],
  ["onAccent", "accent"],
];

/** Page interne du système de design (UI-05) : palettes, contrastes, typographie. */
export default async function DesignPage({ params }: PageProps<"/[locale]/design">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("design");

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-6 py-12">
        <h1 className="font-heading text-accent text-3xl">{t("title")}</h1>
        <p className="text-muted mt-2">{t("intro")}</p>
        <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {THEME_IDS.map((id) => (
            <section
              key={id}
              data-theme={id}
              className="border-line bg-bg text-text rounded-lg border p-5"
            >
              <h2 className="font-heading text-accent text-xl">{id}</h2>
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
              <h3 className="text-muted mt-4 text-sm">{t("contrast")}</h3>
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
        <section className="mt-12">
          <h2 className="font-heading text-accent text-2xl">{t("typography")}</h2>
          <p className="font-heading mt-4 text-3xl">{t("headingSample")}</p>
          <p className="font-body mt-2 text-lg">{t("bodySample")}</p>
        </section>
      </main>
    </>
  );
}
