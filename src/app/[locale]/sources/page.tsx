import type { Metadata } from "next";
import type { Locale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SiteHeader } from "@/components/SiteHeader";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/sources">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "sources" });
  return { title: t("title") };
}

const ITEMS = ["cliopatria", "cshapes", "naturalEarth", "wikipedia", "code"] as const;

/** Attributions des données et licences (décision 0004). */
export default async function SourcesPage({ params }: PageProps<"/[locale]/sources">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("sources");
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-6 py-16">
        <h1 className="font-heading text-accent text-3xl">{t("title")}</h1>
        <p className="text-muted mt-4">{t("intro")}</p>
        <ul className="mt-8 list-disc space-y-3 ps-6">
          {ITEMS.map((key) => (
            <li key={key}>{t(key)}</li>
          ))}
        </ul>
      </main>
    </>
  );
}
