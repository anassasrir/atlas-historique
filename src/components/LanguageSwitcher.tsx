"use client";

import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { control } from "./ui/styles";

/** Ordre du menu : français, arabe, anglais. */
const ORDER = ["fr", "ar", "en"] as const;

/**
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
        className={`${control} text-muted hover:text-text flex w-20 cursor-pointer list-none items-center justify-center gap-1.5 px-2 py-1.5 [&::-webkit-details-marker]:hidden`}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 shrink-0" fill="none">
          <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.6" />
          <path
            d="M3.5 12h17M12 3.5c2.4 2.3 3.6 5.2 3.6 8.5s-1.2 6.2-3.6 8.5c-2.4-2.3-3.6-5.2-3.6-8.5S9.6 5.8 12 3.5z"
            stroke="currentColor"
            strokeWidth="1.6"
          />
        </svg>
        <span className="sr-only">{t("header.languages")}</span>
        <span className="text-text font-semibold" lang="en">
          {current.toUpperCase()}
        </span>
      </summary>
      <ul
        aria-label={t("header.languages")}
        className="border-line bg-surface absolute end-0 z-50 mt-1 min-w-36 rounded-md border py-1 shadow-xl"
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
              className={`hover:bg-bg/60 flex items-center justify-between gap-3 px-3 py-1.5 text-sm ${
                locale === current ? "text-accent font-semibold" : ""
              }`}
            >
              {t(`languageNames.${locale}`)}
              {locale === current && <span aria-hidden="true">✓</span>}
            </Link>
          </li>
        ))}
      </ul>
    </details>
  );
}
