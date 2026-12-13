import { getTranslations } from "next-intl/server";
import { Fragment } from "react";
import { Link } from "@/i18n/navigation";

/** Fil d'Ariane des pages d'entités (maquette 03) : liens, puis la page courante. */
export async function Breadcrumb({ items }: { items: { href?: string; label: string }[] }) {
  const t = await getTranslations("dynasty");
  return (
    <nav aria-label={t("breadcrumb")} className="text-muted text-sm">
      {items.map((item, i) => (
        <Fragment key={item.label}>
          {i > 0 && (
            <span aria-hidden className="mx-2">
              ›
            </span>
          )}
          {item.href ? (
            <Link href={item.href} className="hover:text-accent">
              {item.label}
            </Link>
          ) : (
            <span aria-current="page" className="text-text">
              {item.label}
            </span>
          )}
        </Fragment>
      ))}
    </nav>
  );
}
