import { getTranslations } from "next-intl/server";
import type { Atlas } from "@/atlases/config";
import { Link } from "@/i18n/navigation";

/** Carte d'un atlas sur le portail : active (lien) ou « Bientôt disponible ». */
export async function AtlasCard({ atlas }: { atlas: Atlas }) {
  const t = await getTranslations();
  const active = atlas.status === "active";
  return (
    <article
      data-theme={atlas.theme}
      data-testid={`atlas-card-${atlas.slug}`}
      data-status={atlas.status}
      className={`bg-surface relative flex flex-col rounded-lg border p-6 ${
        active ? "border-accent shadow-accent/20 shadow-lg" : "border-line opacity-80"
      }`}
    >
      {!active && (
        <span className="border-line bg-bg text-muted absolute end-4 top-4 rounded-full border px-3 py-1 text-xs">
          {t("portal.comingSoon")}
        </span>
      )}
      <h2 className="font-heading text-accent mt-8 text-2xl">{t(`atlases.${atlas.slug}.name`)}</h2>
      <p className="text-accent mt-1 text-sm">{t(`atlases.${atlas.slug}.tagline`)}</p>
      <p className="text-text mt-4 flex-1">{t(`atlases.${atlas.slug}.description`)}</p>
      {active ? (
        <Link
          href={`/${atlas.slug}`}
          className="bg-accent text-on-accent mt-6 inline-flex items-center justify-center gap-2 self-start rounded-md px-5 py-2 font-semibold hover:opacity-90"
        >
          {t("portal.explore")} <span className="rtl:rotate-180">→</span>
        </Link>
      ) : (
        <Link
          href={`/${atlas.slug}`}
          className="border-line text-muted hover:text-text mt-6 self-start rounded-md border px-5 py-2"
        >
          {t("portal.soon")}
        </Link>
      )}
    </article>
  );
}
