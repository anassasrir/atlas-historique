"use client";

import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { control } from "./ui/styles";

/** Ordre de la maquette : français, arabe, anglais. */
const ORDER = ["fr", "ar", "en"] as const;

/**
 * Sélecteur FR / AR / EN (maquette 02) : garde la page et ses paramètres (ex. l'année). Le portail
 * le coupe en deux (`locales`) ; `fullNames` écrit le nom de la langue au lieu de son code.
 */
export function LanguageSwitcher({
  locales = ORDER,
  fullNames = false,
}: {
  locales?: readonly (typeof ORDER)[number][];
  fullNames?: boolean;
}) {
  const t = useTranslations();
  const current = useLocale();
  const pathname = usePathname();
  const query = Object.fromEntries(useSearchParams().entries());

  return (
    <nav
      aria-label={t("header.languages")}
      className={`${control} flex items-center gap-0.5 px-2 py-1`}
    >
      {locales
        .filter((l) => routing.locales.includes(l))
        .map((locale, index) => (
          <span key={locale} className="flex items-center gap-1">
            {index > 0 && (
              <span aria-hidden="true" className="text-muted/60">
                /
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
                  ? "text-text px-0.5 font-bold"
                  : "text-muted hover:text-text px-0.5"
              }
            >
              {fullNames ? t(`languageNames.${locale}`) : locale.toUpperCase()}
            </Link>
          </span>
        ))}
    </nav>
  );
}
