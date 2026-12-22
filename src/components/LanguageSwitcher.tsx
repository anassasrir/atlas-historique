"use client";

import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

/** Ordre du menu : français, arabe, anglais. */
const ORDER = ["fr", "ar", "en"] as const;

/**
 * Sur téléphone (maquette), le même bouton devient le menu de l'en-tête (⋯) : langues, puis
 * sources et licences (le pied de page est masqué sur la carte).
 *
 * Choix de la langue, le même sur toutes les pages : un bouton de largeur fixe (globe et code de
 * la langue ouverte) qui déplie la liste des langues, chacune écrite dans sa propre langue. Garde
 * la page et ses paramètres (ex. l'année).
 */
export function LanguageSwitcher() {
  const t = useTranslations();
  const current = useLocale();
  const pathname = usePathname();
  const query = Object.fromEntries(useSearchParams().entries());

  return (
    <details className="relative" data-testid="language-switcher">
      <summary
        title={t(`languageNames.${current}`)}
        className={`text-muted hover:text-text md:border-line md:bg-bg/60 flex size-11 cursor-pointer list-none items-center justify-center gap-1.5 md:size-auto md:w-20 md:rounded-md md:border md:px-2 md:py-1.5 md:text-sm [&::-webkit-details-marker]:hidden`}
      >
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="size-5 md:hidden"
          fill="currentColor"
        >
          <circle cx="12" cy="5" r="1.8" />
          <circle cx="12" cy="12" r="1.8" />
          <circle cx="12" cy="19" r="1.8" />
        </svg>
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="hidden size-4 shrink-0 md:block"
          fill="none"
        >
          <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.6" />
          <path
            d="M3.5 12h17M12 3.5c2.4 2.3 3.6 5.2 3.6 8.5s-1.2 6.2-3.6 8.5c-2.4-2.3-3.6-5.2-3.6-8.5S9.6 5.8 12 3.5z"
            stroke="currentColor"
            strokeWidth="1.6"
          />
        </svg>
        <span className="sr-only md:hidden">{t("header.menu")}</span>
        <span className="sr-only max-md:hidden">{t("header.languages")}</span>
        <span className="text-text hidden font-semibold md:inline" lang="en">
          {current.toUpperCase()}
        </span>
      </summary>
      <ul
        aria-label={t("header.languages")}
        className="border-line bg-surface absolute end-0 z-50 mt-1 min-w-44 rounded-md border py-1 shadow-xl"
      >
        {ORDER.filter((l) => routing.locales.includes(l)).map((locale) => (
          <li key={locale}>
            <Link
              href={{ pathname, query }}
              locale={locale}
              // Pas de préchargement : il referait un appel serveur à chaque changement d'année.
              prefetch={false}
              lang={locale}
              hrefLang={locale}
              aria-current={locale === current ? "true" : undefined}
              className={`hover:bg-bg/60 flex items-center justify-between gap-3 px-3 py-2.5 text-sm md:py-1.5 ${
                locale === current ? "text-accent font-semibold" : ""
              }`}
            >
              {t(`languageNames.${locale}`)}
              {locale === current && <span aria-hidden="true">✓</span>}
            </Link>
          </li>
        ))}
        <li className="border-line mt-1 border-t pt-1 md:hidden">
          <Link
            href="/sources"
            prefetch={false}
            data-testid="menu-sources"
            className="hover:bg-bg/60 text-muted block px-3 py-2 text-sm"
          >
            {t("footer.sources")}
          </Link>
        </li>
      </ul>
    </details>
  );
}
