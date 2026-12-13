import type { ReactNode } from "react";

/**
 * Titre de page (h1), le même sur toutes les pages : surtitre éventuel (type d'entité), titre doré
 * et chapeau. `testId` garde les repères des tests de bout en bout.
 */
export function PageTitle({
  kicker,
  intro,
  testId,
  className = "",
  children,
}: {
  kicker?: ReactNode;
  intro?: ReactNode;
  testId?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      {kicker && (
        <p className="text-accent text-xs font-semibold tracking-wide uppercase">{kicker}</p>
      )}
      <h1 className="font-heading text-accent text-3xl" data-testid={testId}>
        {children}
      </h1>
      {intro && <p className="text-muted mt-2">{intro}</p>}
    </div>
  );
}

/** Titre de section (h2) : grand dans le contenu, petit dans les colonnes latérales. */
export function SectionTitle({
  id,
  size = "md",
  className = "",
  children,
}: {
  id?: string;
  size?: "md" | "sm";
  className?: string;
  children: ReactNode;
}) {
  return (
    <h2
      id={id}
      className={`font-heading text-accent ${size === "md" ? "text-xl" : "text-lg"} ${className}`.trim()}
    >
      {children}
    </h2>
  );
}
