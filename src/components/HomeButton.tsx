import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { control } from "./ui/styles";

/**
 * Retour, dans l'en-tête de toutes les pages. Ordinateur : « Accueil », vers le portail.
 * Téléphone (maquette) : une flèche vers la page parente, la carte depuis une fiche, le portail
 * depuis la carte ; aucune sur le portail.
 */
export function HomeButton({ back }: { back?: { href: string; map: boolean } }) {
  const t = useTranslations("header");
  const label = back?.map ? t("backToMap") : t("backToPortal");
  return (
    <>
      <Link
        href="/"
        title={t("backToPortal")}
        aria-label={t("backToPortal")}
        data-testid="home-button"
        className={`${control} text-muted hover:border-accent hover:text-text hidden min-h-9 shrink-0 items-center gap-2 px-2.5 md:flex`}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 shrink-0" fill="none">
          <path
            d="M4 11l8-7 8 7M6 9.5V20h4.5v-5.5h3V20H18V9.5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span>{t("home")}</span>
      </Link>
      {back && (
        <Link
          href={back.href}
          prefetch={false}
          title={label}
          aria-label={label}
          data-testid="back-button"
          className="text-text hover:text-accent -ms-1 flex size-11 shrink-0 items-center justify-center md:hidden"
        >
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="size-6 rtl:-scale-x-100"
            fill="none"
          >
            <path
              d="M15 5l-7 7 7 7"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </Link>
      )}
    </>
  );
}
