/**
 * Sommaire d'une page longue sur téléphone : puces qui mènent aux sections, en tête de l'article,
 * à la ligne (aucun défilement de côté). Masqué sur grand écran, où les colonnes tiennent.
 */
export function SectionNav({
  label,
  items,
}: {
  label: string;
  items: readonly { id: string; label: string }[];
}) {
  if (items.length < 2) return null;
  return (
    <nav
      aria-label={label}
      data-testid="section-nav"
      className="border-line mt-4 flex flex-wrap gap-1 border-y py-2.5 lg:hidden"
    >
      {items.map((item) => (
        <a
          key={item.id}
          href={`#${item.id}`}
          className="border-line bg-bg text-muted hover:text-text flex min-h-8 shrink-0 items-center rounded-full border px-2.5 text-xs whitespace-nowrap"
        >
          {item.label}
        </a>
      ))}
    </nav>
  );
}
