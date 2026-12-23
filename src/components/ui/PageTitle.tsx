import type { ReactNode } from "react";

/**
 * Titre de page (h1), le même sur toutes les pages : surtitre éventuel (type d'entité), titre doré
 * et chapeau. `testId` garde les repères des tests de bout en bout.
 */
export function PageTitle({
  as: Tag = "h1",
  kicker,
  intro,
  testId,
  className = "",
  children,
}: {
  /** `p` : même rendu sans titre de document (exemple du catalogue `/design`). */
  as?: "h1" | "p";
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
      <Tag className="font-heading text-accent text-2xl md:text-3xl" data-testid={testId}>
        {children}
      </Tag>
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
      className={`font-heading text-accent scroll-mt-4 ${size === "md" ? "text-lg md:text-xl" : "text-base md:text-lg"} ${className}`.trim()}
    >
      {children}
    </h2>
  );
}
