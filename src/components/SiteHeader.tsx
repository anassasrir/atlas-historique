import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { StarMark } from "./StarMark";

/** En-tête commun : emblème, titre (avec son pendant dans l'autre écriture), langues. */
export async function SiteHeader({ title, subtitle }: { title?: string; subtitle?: string }) {
  const t = await getTranslations("header");
  return (
    <header className="border-line bg-surface/80 border-b">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4">
        <Link href="/" className="text-accent flex items-center gap-3" title={t("backToPortal")}>
          <StarMark />
          <span className="flex flex-col leading-tight sm:flex-row sm:items-baseline sm:gap-2">
            <span className="font-heading text-lg tracking-wide uppercase sm:text-xl">
              {title ?? t("title")}
            </span>
            <span className="text-muted text-sm">/ {subtitle ?? t("titleAlt")}</span>
          </span>
        </Link>
        {/* useSearchParams impose une frontière Suspense pour le rendu statique. */}
        <Suspense>
          <LanguageSwitcher />
        </Suspense>
      </div>
    </header>
  );
}
