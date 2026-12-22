"use client";

import { useLocale, useTranslations } from "next-intl";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { entryHref, search, SEARCH_KINDS, type SearchEntry } from "@/lib/search";
import { control } from "./ui/styles";

/** Événement qui ouvre la recherche depuis une autre commande (barre d'outils de la carte). */
export const OPEN_SEARCH = "atlas:open-search";

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 shrink-0" fill="none">
      <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M16 16l4.5 4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Recherche instantanée de l'en-tête (étape 5) : combobox accessible (flèches, Entrée, Échap).
 * L'index de l'atlas (`/<langue>/<atlas>/search.json`) est chargé au premier focus. Sur
 * téléphone, une loupe ouvre le champ en haut de l'écran.
 */
export function SearchBox({ atlas }: { atlas: string }) {
  const t = useTranslations("search");
  const locale = useLocale();
  const router = useRouter();
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const requested = useRef(false);
  const [index, setIndex] = useState<SearchEntry[] | null>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const [overlay, setOverlay] = useState(false);

  const load = () => {
    if (requested.current) return;
    requested.current = true;
    fetch(`/${locale}/${atlas}/search.json`)
      .then((r) => r.json() as Promise<SearchEntry[]>)
      .then(setIndex)
      .catch(() => {
        requested.current = false;
      });
  };
  const results = useMemo(() => (index ? search(index, query) : []), [index, query]);
  const showList = open && query.trim().length >= 2;

  const close = () => {
    setOpen(false);
    setOverlay(false);
  };
  const go = (entry: SearchEntry | undefined) => {
    if (!entry) return;
    close();
    setQuery("");
    router.push(entryHref(atlas, entry));
  };
  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setOpen(true);
      if (results.length === 0) return;
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((a) => (a + step + results.length) % results.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      go(results[active]);
    } else if (e.key === "Escape") {
      close();
    }
  };

  const openOverlay = () => {
    setOverlay(true);
    load();
    requestAnimationFrame(() => input.current?.focus());
  };
  const openRef = useRef(openOverlay);
  useEffect(() => {
    openRef.current = openOverlay;
  });
  useEffect(() => {
    const listener = () => openRef.current();
    window.addEventListener(OPEN_SEARCH, listener);
    return () => window.removeEventListener(OPEN_SEARCH, listener);
  }, []);

  return (
    <>
      <button
        type="button"
        data-testid="search-open"
        aria-label={t("open")}
        onClick={openOverlay}
        className="border-line text-muted hover:text-text flex size-10 items-center justify-center rounded-md border md:hidden"
      >
        <SearchIcon />
      </button>
      <div
        data-testid="search"
        className={
          overlay
            ? "bg-surface border-line fixed inset-x-0 top-0 z-50 flex gap-2 border-b p-2"
            : "relative hidden md:block"
        }
      >
        <label
          className={`${control} text-muted focus-within:border-accent flex flex-1 items-center gap-2 px-3 py-1.5`}
        >
          <SearchIcon />
          <span className="sr-only">{t("label")}</span>
          <input
            ref={input}
            type="search"
            role="combobox"
            data-testid="search-input"
            aria-expanded={showList}
            aria-controls={`${id}-results`}
            aria-autocomplete="list"
            aria-activedescendant={showList && results[active] ? `${id}-${active}` : undefined}
            autoComplete="off"
            placeholder={t("placeholder")}
            value={query}
            onFocus={() => {
              load();
              setOpen(true);
            }}
            onBlur={() => setTimeout(close, 150)}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
              setOpen(true);
            }}
            onKeyDown={onKeyDown}
            className="text-text placeholder:text-muted/80 w-full bg-transparent outline-none md:w-56"
          />
        </label>
        {overlay && (
          <button
            type="button"
            onClick={close}
            aria-label={t("close")}
            className="text-muted hover:text-text px-2 text-xl"
          >
            ×
          </button>
        )}
        {showList && (
          <ul
            id={`${id}-results`}
            role="listbox"
            aria-label={t("label")}
            data-testid="search-results"
            className="bg-surface border-line absolute inset-x-0 top-full z-50 mt-1 max-h-[70vh] overflow-y-auto rounded-md border shadow-lg md:start-auto md:w-96"
          >
            {index === null ? (
              <li className="text-muted px-3 py-2 text-sm">{t("loading")}</li>
            ) : results.length === 0 ? (
              <li className="text-muted px-3 py-2 text-sm">{t("none", { query })}</li>
            ) : (
              results.map((entry, i) => (
                <li
                  key={`${entry[0]}-${entry[1]}`}
                  id={`${id}-${i}`}
                  role="option"
                  aria-selected={i === active}
                  data-testid="search-result"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => go(entry)}
                  onMouseEnter={() => setActive(i)}
                  className={`flex cursor-pointer items-baseline justify-between gap-3 px-3 py-2 text-sm ${
                    i === active ? "bg-accent/15 text-text" : "text-text/90"
                  }`}
                >
                  <span className="min-w-0 truncate">{entry[2]}</span>
                  <span className="text-muted shrink-0 text-xs">
                    {t(`kinds.${SEARCH_KINDS[entry[0]]}`)}
                    {entry[3] && ` · ${entry[3]}`}
                  </span>
                </li>
              ))
            )}
          </ul>
        )}
      </div>
    </>
  );
}
