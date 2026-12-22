"use client";

import type { ReactNode } from "react";
import { usePortalView } from "@/lib/portal-view";
import { PortalViewToggle } from "./PortalViewToggle";

/**
 * Liste des atlas du portail sur téléphone : le même choix de vue que la carte (gardé d'une
 * visite à l'autre), puis les lignes de la vue choisie.
 */
export function PortalList({ region, religion }: { region: ReactNode; religion: ReactNode }) {
  const view = usePortalView();
  return (
    <div data-view={view}>
      <PortalViewToggle className="flex w-full" testId="portal-list-view" />
      <ul className="mt-3 grid gap-2" data-testid="portal-rows">
        {view === "region" ? region : religion}
      </ul>
    </div>
  );
}
