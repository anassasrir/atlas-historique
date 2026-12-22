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
 * En-tête commun, d'après la maquette 02 : emblème de l'atlas et titre dans sa police, dans la langue de
 * la page seulement, précédés du bouton d'accueil ; à droite, les langues et la recherche (étape 5).
 */
export function SiteHeader({ atlas }: { atlas?: string }) {
  return (
    <header className="border-line bg-surface border-b">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2 sm:px-6 sm:py-3">
        <div className="flex min-w-0 items-center gap-2 sm:gap-4">
          <HomeButton />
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
