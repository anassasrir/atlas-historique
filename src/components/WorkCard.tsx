import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { criterionOf, type Work } from "@/lib/works";
import { RemoteImage } from "./RemoteImage";

/**
 * Œuvre de la rubrique « Culture » d'un pays (ticket 94) : titre (lien Wikipédia), année, auteurs
 * (lien vers leur fiche dans l'atlas), raison du choix, et image libre avec son crédit.
 */
export async function WorkCard({
  work,
  atlas,
}: {
  work: Work;
  /** Atlas des fiches des auteurs. */
  atlas: string;
}) {
  const t = await getTranslations("works");
  const credits = await getTranslations("entityImage");
  const criterion = criterionOf(work);
  return (
    <article
      data-testid="work-card"
      data-work={work.id}
      className="border-line flex h-full gap-3 rounded-md border p-3"
    >
      {work.image && (
        <RemoteImage
          src={work.image[0]}
          alt={t("imageAlt", { name: work.name })}
          className="border-line bg-bg h-24 w-18 shrink-0 rounded border object-cover"
        />
      )}
      <div className="min-w-0 flex-1 text-sm">
        <p className="leading-tight font-semibold">
          {work.url ? (
            <a
              href={work.url}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-accent"
            >
              <bdi>{work.name}</bdi>
            </a>
          ) : (
            <bdi>{work.name}</bdi>
          )}
          {work.year !== undefined && (
            <span className="text-muted font-normal"> ({String(work.year)})</span>
          )}
        </p>
        {work.authors.length > 0 && (
          <p className="text-muted mt-0.5">
            {work.authors.map((author, i) => (
              <span key={author.name}>
                {i > 0 && " · "}
                {author.figure ? (
                  <Link
                    href={`/${atlas}/figures/${author.figure}`}
                    className="hover:text-accent underline underline-offset-4"
                  >
                    <bdi>{author.name}</bdi>
                  </Link>
                ) : (
                  <bdi>{author.name}</bdi>
                )}
              </span>
            ))}
          </p>
        )}
        {criterion && (
          <p className="text-accent mt-1 text-xs" data-testid="work-criterion">
            {criterion.key === "prize"
              ? t(`prizes.${criterion.prize}`)
              : criterion.key === "unesco"
                ? t("unesco")
                : t("languages", { count: work.languages })}
          </p>
        )}
        {work.image && (
          <p className="text-muted mt-1 truncate text-[0.65rem]">
            <a
              href={work.image[3]}
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
              title={credits("credit", {
                author: work.image[1] || credits("unknownAuthor"),
                license: work.image[2],
              })}
            >
              {t("imageCredit", {
                author: work.image[1] || credits("unknownAuthor"),
                license: work.image[2],
              })}
            </a>
          </p>
        )}
      </div>
    </article>
  );
}
