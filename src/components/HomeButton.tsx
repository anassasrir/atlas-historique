import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { control } from "./ui/styles";

/** Retour à l'accueil, dans l'en-tête de toutes les pages. Sur téléphone, l'icône seule. */
export function HomeButton() {
  const t = useTranslations("header");
  return (
    <Link
      href="/"
      title={t("backToPortal")}
      aria-label={t("backToPortal")}
      data-testid="home-button"
      className={`${control} text-muted hover:border-accent hover:text-text flex min-h-9 shrink-0 items-center gap-2 px-2.5`}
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
      <span className="hidden md:inline">{t("home")}</span>
    </Link>
  );
}
