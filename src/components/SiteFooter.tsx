import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { APP_VERSION } from "@/lib/version";

export async function SiteFooter() {
  const t = await getTranslations("footer");
  return (
    <footer
      data-testid="site-footer"
      className="site-footer border-line bg-surface text-muted border-t py-4 text-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 md:px-6">
        <span>
          Atlas historique ·{" "}
          <span data-testid="app-version">{t("version", { version: APP_VERSION })}</span>
        </span>
        <Link href="/sources" className="hover:text-accent">
          {t("sources")}
        </Link>
      </div>
    </footer>
  );
}
