import { Suspense } from "react";
import type { Locale } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { SearchBox } from "./SearchBox";
import { StarMark } from "./StarMark";
import { ENTITY_ATLASES } from "@/app/[locale]/[atlas]/data";

/** Atlas cherché depuis le portail et les pages communes : hors de tout atlas. */
const DEFAULT_SEARCH_ATLAS = "musulman";
/** Atlas qui ont leur index de recherche : la recherche porte sur l'atlas ouvert. */
const SEARCH_ATLASES: ReadonlySet<string> = new Set(ENTITY_ATLASES);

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
          <SearchBox atlas={atlas && SEARCH_ATLASES.has(atlas) ? atlas : DEFAULT_SEARCH_ATLAS} />
        </div>
      </div>
    </header>
  );
}
