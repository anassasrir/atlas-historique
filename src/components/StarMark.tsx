/** Emblème : étoile à huit branches (khatam), dessinée en couleur courante. */
export function StarMark({ className = "size-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className} fill="none">
      <rect x="7" y="7" width="18" height="18" stroke="currentColor" strokeWidth="1.5" />
      <rect
        x="7"
        y="7"
        width="18"
        height="18"
        stroke="currentColor"
        strokeWidth="1.5"
        transform="rotate(45 16 16)"
      />
      <circle cx="16" cy="16" r="3" fill="currentColor" />
    </svg>
  );
}
