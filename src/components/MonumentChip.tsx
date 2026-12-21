import { useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { yearText } from "@/lib/year-label";
import type { PageImage } from "./EntityImage";

/** Vignette de 120 px (largeur normalisée de Wikimedia) au lieu du bandeau de 960 px. */
/** Monument d'une page de ville ou de dynastie : vignette (s'il y a une photo), nom et année. */
export function MonumentChip({
  monument,
  image,
  href,
}: {
  monument: { id: string; n: string; y: number; circa?: true };
  image: PageImage | undefined;
  /** Lien (la carte à l'année de construction) ; sans lien, simple étiquette. */
  href?: string;
}) {
  const locale = useLocale();
  // « ~ » : date approximative.
  const year = `${monument.circa ? "~" : ""}${yearText(monument.y, locale)}`;
  const body = (
    <>
      {image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={image[0].replace(/\/\d+px-([^/]+)$/, "/120px-$1")}
          alt=""
          loading="lazy"
          className="size-12 shrink-0 rounded object-cover"
          data-testid="monument-thumb"
        />
      )}
      <span>
        {monument.n} <span className="text-muted text-sm">({year})</span>
      </span>
    </>
  );
  const className =
    "border-line flex items-center gap-3 rounded-md border px-2 py-1.5 pe-3" +
    (href ? " hover:border-accent" : "");
  return href ? (
    <Link href={href} className={className}>
      {body}
    </Link>
  ) : (
    <span className={className}>{body}</span>
  );
}
