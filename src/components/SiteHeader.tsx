import { Suspense } from "react";
import type { Locale } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { StarMark } from "./StarMark";

/**
 * En-tête commun, d'après la maquette 02 : emblème, titre en capitales dorées et, dessous, le
 * même titre dans les deux autres langues ; à droite, les langues et la recherche (étape 5).
 */
export async function SiteHeader({ atlas }: { atlas?: string }) {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("header");
  const titleIn = async (l: Locale) => {
    const tl = await getTranslations({ locale: l });
    return atlas ? tl(`atlases.${atlas}.name`) : tl("header.title");
  };
  const title = await titleIn(locale);
  // Titre dans les autres langues : l'arabe d'abord, comme sur la maquette.
  const others = await Promise.all(
    (["ar", "en", "fr"] as const)
      .filter((l) => l !== locale && routing.locales.includes(l))
      .map(async (l) => ({ l, text: await titleIn(l) })),
  );

  return (
    <header className="border-line bg-surface border-b">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-3 py-2 sm:px-6 sm:py-3">
        <Link href="/" className="flex items-center gap-3" title={t("backToPortal")}>
          <StarMark className="text-accent size-8 shrink-0 sm:size-10" />
          <span className="flex min-w-0 flex-col leading-tight">
            <span
              data-testid="header-title"
              className="font-heading text-accent text-lg font-bold tracking-wide uppercase sm:text-xl"
            >
              {title}
            </span>
            <span className="text-muted hidden truncate text-xs sm:block sm:text-sm">
              {others.map(({ l, text }, i) => (
                <span key={l} lang={l}>
                  {i > 0 && " / "}
                  <bdi className={l === "ar" ? "" : "uppercase"}>{text}</bdi>
                </span>
              ))}
            </span>
          </span>
        </Link>
        <div className="flex items-center gap-3">
          {/* useSearchParams impose une frontière Suspense pour le rendu statique. */}
          <Suspense>
            <LanguageSwitcher />
          </Suspense>
          <label className="border-line bg-bg/60 text-muted hidden items-center gap-2 rounded-md border px-3 py-1.5 text-sm md:flex">
            <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4" fill="none">
              <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.6" />
              <path
                d="M16 16l4.5 4.5"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
            <span className="sr-only">{t("search")}</span>
            {/* Recherche : étape 5 ; le champ est visible mais inactif d'ici là. */}
            <input
              type="search"
              disabled
              placeholder={t("searchSoon")}
              title={t("searchSoon")}
              className="placeholder:text-muted/80 w-44 bg-transparent disabled:cursor-not-allowed"
            />
          </label>
        </div>
      </div>
    </header>
  );
}
