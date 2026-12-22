import { Suspense } from "react";
import { AtlasSwitcher } from "./AtlasSwitcher";
import { AtlasTitle } from "./AtlasTitle";
import { HomeButton } from "./HomeButton";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { SearchBox } from "./SearchBox";
import { ENTITY_ATLASES } from "@/app/[locale]/[atlas]/data";

/** Atlas cherché depuis le portail et les pages communes : hors de tout atlas. */
const DEFAULT_SEARCH_ATLAS = "musulman";
/** Atlas qui ont leur index de recherche : la recherche porte sur l'atlas ouvert. */
const SEARCH_ATLASES: ReadonlySet<string> = new Set(ENTITY_ATLASES);

/**
 * En-tête de toutes les pages, portail compris, d'après la maquette 02 : bouton d'accueil (flèche
 * retour sur téléphone), emblème
 * et titre de l'atlas dans sa police (le nom du site hors atlas) ; à droite, les autres atlas, la
 * langue et la recherche. Hauteur fixe et titre sur une ligne : la forme ne change ni avec la
 * langue ni avec la page, seul le sens de lecture s'inverse en arabe.
 */
export function SiteHeader({
  atlas,
  back,
}: {
  atlas?: string;
  /** Téléphone : cible de la flèche retour (la carte de l'atlas, ou le portail). Aucune : pas de flèche. */
  back?: "map" | "portal";
}) {
  const target = back && {
    href: back === "map" && atlas ? `/${atlas}` : "/",
    map: back === "map" && Boolean(atlas),
  };
  return (
    <header className="border-line bg-surface border-b">
      <div className="flex h-14 items-center justify-between gap-2 px-3 sm:h-16 sm:px-6">
        <div className="flex min-w-0 items-center gap-2 sm:gap-4">
          <HomeButton back={target} />
          <AtlasTitle atlas={atlas} size="lg" testId="header-title" />
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          {/* useSearchParams impose une frontière Suspense pour le rendu statique. */}
          <Suspense>
            {atlas && (
              <div className="hidden sm:block">
                <AtlasSwitcher current={atlas} />
              </div>
            )}
            <LanguageSwitcher />
          </Suspense>
          <SearchBox atlas={atlas && SEARCH_ATLASES.has(atlas) ? atlas : DEFAULT_SEARCH_ATLAS} />
        </div>
      </div>
    </header>
  );
}
