import type { ReactNode } from "react";
import { Breadcrumb, type Crumb } from "@/components/Breadcrumb";
import { SiteHeader } from "@/components/SiteHeader";
import { PAGE_WIDTHS, type PageWidth } from "./styles";

/**
 * Gabarit commun des pages (hors carte) : thème de l'atlas, en-tête, fil d'Ariane et colonne de
 * contenu aux mêmes marges partout. Le pied de page vient de la mise en page de la langue.
 */
export function PageLayout({
  atlas,
  theme,
  width = "wide",
  breadcrumb,
  children,
}: {
  /** Atlas de la page : titre de l'en-tête et thème. Absent sur le portail et les pages communes. */
  atlas?: string;
  theme?: string;
  width?: PageWidth;
  breadcrumb?: Crumb[];
  children: ReactNode;
}) {
  return (
    <div data-theme={theme} className="bg-bg text-text min-h-[calc(100vh-3.5rem)]">
      <SiteHeader atlas={atlas} back={atlas ? "map" : "portal"} />
      <main
        className={`mx-auto ${PAGE_WIDTHS[width]} px-4 py-6 max-md:text-[0.9375rem] md:px-6 md:py-8`}
      >
        {breadcrumb && <Breadcrumb items={breadcrumb} />}
        {children}
      </main>
    </div>
  );
}
