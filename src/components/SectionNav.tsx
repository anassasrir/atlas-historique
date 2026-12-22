/**
 * Sommaire d'une page longue sur téléphone : puces qui mènent aux sections, collées en haut de
 * l'écran pendant la lecture. Masqué sur grand écran, où les colonnes tiennent sans défiler.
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
      className="border-line bg-surface/95 sticky top-0 z-10 -mx-5 mt-4 flex [scrollbar-width:none] gap-1.5 overflow-x-auto border-y px-5 py-2 backdrop-blur md:-mx-8 md:px-8 lg:hidden"
    >
      {items.map((item) => (
        <a
          key={item.id}
          href={`#${item.id}`}
          className="border-line bg-bg text-muted hover:text-text flex min-h-9 shrink-0 items-center rounded-full border px-3 text-xs whitespace-nowrap"
        >
          {item.label}
        </a>
      ))}
    </nav>
  );
}
