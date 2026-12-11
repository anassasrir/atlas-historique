"use client";

import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

/** Sélecteur FR | EN | AR : garde la page et ses paramètres (ex. l'année de la frise). */
export function LanguageSwitcher() {
  const t = useTranslations();
  const current = useLocale();
  const pathname = usePathname();
  const query = Object.fromEntries(useSearchParams().entries());

  return (
    <nav aria-label={t("header.languages")} className="flex items-center gap-1 text-sm">
      {routing.locales.map((locale, index) => (
        <span key={locale} className="flex items-center gap-1">
          {index > 0 && (
            <span aria-hidden="true" className="text-line">
              |
            </span>
          )}
          <Link
            href={{ pathname, query }}
            locale={locale}
            // Pas de préchargement : il referait un appel serveur à chaque changement d'année.
            prefetch={false}
            lang={locale}
            hrefLang={locale}
            aria-current={locale === current ? "true" : undefined}
            title={t(`languageNames.${locale}`)}
            className={
              locale === current
                ? "text-accent px-1 font-semibold"
                : "text-muted hover:text-text px-1"
            }
          >
            {locale.toUpperCase()}
          </Link>
        </span>
      ))}
    </nav>
  );
}
