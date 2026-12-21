import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { SearchBox } from "./SearchBox";

/** Atlas cherché depuis le portail : hors de tout atlas. */
const SEARCH_ATLAS = "musulman";

/** En-tête du portail (maquette 08) : arabe d'un côté, titre au centre, FR, EN et recherche de l'autre. */
export async function PortalHeader() {
  const t = await getTranslations("portal");
  return (
    <header className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-3 px-4 py-4 md:grid-cols-[1fr_auto_1fr] md:px-6">
      {/* useSearchParams impose une frontière Suspense pour le rendu statique. */}
      <div className="justify-self-start">
        <Suspense>
          <LanguageSwitcher locales={["ar"]} fullNames />
        </Suspense>
      </div>
      <div className="col-span-2 row-start-2 text-center md:col-span-1 md:col-start-2 md:row-start-1">
        <h1 className="font-heading text-accent text-3xl tracking-wide uppercase lg:text-4xl">
          {t("heading")}
        </h1>
        <p className="text-muted mt-1 text-sm">{t("lead")}</p>
      </div>
      <div className="flex items-center gap-3 justify-self-end">
        <Suspense>
          <LanguageSwitcher locales={["fr", "en"]} />
        </Suspense>
        <SearchBox atlas={SEARCH_ATLAS} />
      </div>
    </header>
  );
}
