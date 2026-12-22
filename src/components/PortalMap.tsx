"use client";

import { useTranslations } from "next-intl";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type MouseEvent,
  type PointerEvent,
} from "react";
import {
  findAtlas,
  themeOf,
  REGION_ENTRIES,
  RELIGION_ENTRIES,
  type PortalEntry,
  type PortalRegion,
} from "@/atlases/config";
import portalAreas from "@/atlases/portal-area.json";
import { Link, useRouter } from "@/i18n/navigation";
import {
  anchorStyle,
  boxStyle,
  clipStyle,
  corners,
  maskStyle,
  outlinePoints,
  stackOrder,
} from "@/lib/portal-map";
import { AtlasTitle } from "./AtlasTitle";
import { primaryButton } from "./ui/styles";

/**
 * Aires des atlas, tirées de leurs données (terres tenues au moins deux siècles, ou encore
 * aujourd'hui). Les plus vastes d'abord : une petite aire posée sur une grande reste visible et
 * reçoit la souris.
 */
type PortalArea = { path: string; panel: readonly [lon: number, lat: number] };
// Le JSON ne garde pas les tuples : panel a toujours deux nombres (generate-atlas-maps.ts).
const PORTAL_AREAS = portalAreas as unknown as Record<string, PortalArea>;
const areasOf = (entries: readonly PortalEntry[]) =>
  entries
    .flatMap((entry) => {
      const area = PORTAL_AREAS[entry.slug];
      return area ? [{ ...entry, path: area.path }] : [];
    })
    .sort((a, b) => b.path.length - a.path.length);
/** Passer d'une région à son encart, ou l'inverse, sans qu'il se ferme ni change (ms). */
const SWITCH_DELAY = 200;
const CLOSE_DELAY = 300;

const WORLD = findAtlas("mondial")!.frame;
/** Rapport de public/maps/portail.svg : degrés corrigés par le cosinus de la latitude moyenne. */
const MAP_RATIO =
  ((WORLD[2] - WORLD[0]) * Math.cos((((WORLD[1] + WORLD[3]) / 2) * Math.PI) / 180)) /
  (WORLD[3] - WORLD[1]);

/** Deux façons de classer les atlas. */
const VIEWS = { region: REGION_ENTRIES, religion: RELIGION_ENTRIES } as const;
type View = keyof typeof VIEWS;
/**
 * Dessin de chaque vue : « area », les aires tirées des données (calque) ; « frame », les
 * rectangles des régions et leur encart. Essai du 2026-12-22 : le calque dans les deux vues.
 */
const DRAWING: Record<View, "area" | "frame"> = { region: "area", religion: "area" };
const AREAS = { region: areasOf(REGION_ENTRIES), religion: areasOf(RELIGION_ENTRIES) };
/**
 * Dernière vue choisie, gardée dans le navigateur : revenir au portail depuis un atlas la
 * rouvre. Lue après l'hydratation (le rendu serveur montre la vue par région).
 */
const VIEW_KEY = "portal-view";
const viewListeners = new Set<() => void>();
/** Vue de la page en cours, si le navigateur refuse le stockage. */
let viewInMemory: View = "region";
const viewStore = {
  subscribe(listener: () => void) {
    viewListeners.add(listener);
    return () => viewListeners.delete(listener);
  },
  get(): View {
    try {
      const stored = localStorage.getItem(VIEW_KEY);
      if (stored === "religion" || stored === "region") return stored;
    } catch {
      // Stockage refusé : la vue choisie sur cette page.
    }
    return viewInMemory;
  },
  set(view: View) {
    viewInMemory = view;
    try {
      localStorage.setItem(VIEW_KEY, view);
    } catch {
      // Stockage refusé (navigation privée stricte) : la vue est gardée en mémoire.
    }
    viewListeners.forEach((listener) => listener());
  },
};
const RANKS = stackOrder(REGION_ENTRIES.map((r) => r.portal.frame!));

const regionId = (slug: string) => `portal-region-${slug}`;
const panelId = (slug: string) => `portal-panel-${slug}`;
/** Teintes de la maquette 08, propres au portail : elles remplacent celles du thème de l'atlas. */
const tint = ({ accent }: PortalRegion["colors"]) => ({ "--at-accent": accent }) as CSSProperties;
const landMask = (style: CSSProperties = { maskSize: "100% 100%" }): CSSProperties => ({
  maskImage: "url(/maps/portail.svg)",
  maskRepeat: "no-repeat",
  ...style,
});
const GROW = "origin-center motion-safe:transition-transform motion-safe:duration-300 ease-out";

/** Encart ouvert : survol (avec délais), focus, toucher, Échap et appui à l'extérieur. */
function useRegionPanel() {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  /** Échap rend le focus à la région : ce focus-là ne doit pas rouvrir l'encart. */
  const restoring = useRef(false);
  const [open, setOpen] = useState<string | null>(null);

  const cancel = () => clearTimeout(timer.current);
  const show = (slug: string | null) => {
    cancel();
    setOpen(slug);
  };
  const enter = (e: PointerEvent, slug: string) => {
    if (e.pointerType === "touch") return;
    cancel();
    if (open === null) setOpen(slug);
    else if (open !== slug) timer.current = setTimeout(() => setOpen(slug), SWITCH_DELAY);
  };
  const leave = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    cancel();
    timer.current = setTimeout(() => {
      // Une région atteinte au clavier garde son encart quand la souris s'en va.
      if (!document.querySelector("[data-region]:focus-visible")) setOpen(null);
    }, CLOSE_DELAY);
  };
  const focus = (slug: string) => {
    if (!restoring.current) show(slug);
  };

  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    if (open === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      clearTimeout(timer.current);
      if (document.getElementById(panelId(open))?.contains(document.activeElement)) {
        restoring.current = true;
        document.getElementById(regionId(open))?.focus();
        restoring.current = false;
      }
      setOpen(null);
    };
    const onPointerDown = (e: globalThis.PointerEvent) => {
      if (!(e.target as Element).closest("[data-region], [data-testid=portal-panel]"))
        setOpen(null);
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  return { open, cancel, show, enter, leave, focus };
}
type PanelState = ReturnType<typeof useRegionPanel>;

/** Encart d'une région : présentation de l'atlas et bouton, ou « Bientôt disponible ». */
function RegionPanel({
  atlas,
  panel,
  drawing,
}: {
  atlas: PortalEntry;
  panel: PanelState;
  drawing: "area" | "frame";
}) {
  const t = useTranslations();
  const { slug, portal } = atlas;
  return (
    <div
      id={panelId(slug)}
      role="group"
      aria-label={t(`atlases.${slug}.name`)}
      data-testid="portal-panel"
      data-slug={slug}
      onPointerEnter={panel.cancel}
      onPointerLeave={panel.leave}
      style={{
        ...tint(portal.colors),
        // Aires : à côté de l'aire, sans la cacher (place calculée avec elle, `pnpm maps:generate`) ;
        // rectangles : au bord de la région (`portal.panel`).
        ...anchorStyle(
          drawing === "area" && PORTAL_AREAS[slug]
            ? { at: PORTAL_AREAS[slug].panel, corner: "top-left" }
            : portal.panel,
          WORLD,
        ),
      }}
      className="border-accent/60 bg-surface text-text absolute z-30 w-72 rounded-lg border p-4 text-start shadow-xl shadow-black/50 xl:w-80"
    >
      <AtlasTitle as="h2" atlas={slug} emblem={!!findAtlas(slug)} />
      <p className="text-muted mt-1 text-xs">{t(`atlases.${slug}.tagline`)}</p>
      <p className="mt-2 text-sm">{t(`atlases.${slug}.description`)}</p>
      {atlas.status === "active" ? (
        <Link href={`/${slug}`} prefetch={false} className={`${primaryButton} mt-3 text-sm`}>
          {t("portal.explore")} <span className="rtl:rotate-180">→</span>
        </Link>
      ) : (
        <p className="border-line text-muted mt-3 inline-block rounded-full border px-3 py-1 text-xs">
          {t("portal.comingSoon")}
        </p>
      )}
    </div>
  );
}

/**
 * Une entrée. Dessin « area » : son nom posé sur un repère, l'aire est dessinée à part. Dessin
 * « frame » : une zone fixe qui reçoit la souris et le focus, et son dessin, qui grandit quand
 * l'encart est ouvert. Séparés, pour que la zone sensible ne bouge pas sous le pointeur.
 */
function RegionItem({
  atlas,
  rank,
  panel,
  drawing,
}: {
  atlas: PortalEntry;
  rank: number;
  panel: PanelState;
  drawing: "area" | "frame";
}) {
  const t = useTranslations();
  const touch = useRef(false);
  const { slug, portal } = atlas;
  const frame = drawing === "frame" ? portal.frame : undefined;
  const active = atlas.status === "active";
  const opened = panel.open === slug;

  const points = frame ? outlinePoints(portal.outline ?? corners(frame), frame) : [];

  const label = (
    <>
      <span data-heading={themeOf(slug)} className="font-heading text-accent block text-base">
        {t(`portal.regions.${slug}.name`)}
      </span>
      <span className="text-text block text-xs">{t(`portal.regions.${slug}.period`)}</span>
      {!active && <span className="text-muted block text-xs">{t("portal.comingSoon")}</span>}
    </>
  );
  const props = {
    id: regionId(slug),
    "data-region": slug,
    "data-testid": regionId(slug),
    "data-status": atlas.status,
    "aria-expanded": opened,
    "aria-controls": opened ? panelId(slug) : undefined,
    onPointerEnter: (e: PointerEvent) => panel.enter(e, slug),
    onPointerLeave: panel.leave,
    onPointerDown: (e: PointerEvent) => {
      touch.current = e.pointerType === "touch";
    },
    onFocus: () => panel.focus(slug),
    onClick: (e: MouseEvent) => {
      // Au toucher, l'appui ouvre l'encart : c'est son bouton qui mène à l'atlas.
      if (touch.current || !active) {
        e.preventDefault();
        panel.show(slug);
      }
      touch.current = false;
    },
    className: !frame
      ? // Un encart ouvert porte déjà le nom et la période : toutes les étiquettes s'effacent.
        `${GROW} bg-bg/75 border-accent/50 outline-accent absolute z-20 rounded border px-2 py-1 text-start whitespace-nowrap focus-visible:outline-2 motion-safe:transition-[opacity,transform] ${
          panel.open ? "opacity-0 focus-visible:opacity-100" : ""
        }`
      : "peer absolute block cursor-pointer outline-none",
    style: {
      ...tint(portal.colors),
      ...(frame
        ? { ...boxStyle(frame, WORLD), ...clipStyle(points), zIndex: rank }
        : anchorStyle(portal.label, WORLD)),
    },
  };
  const content = frame ? <span className="sr-only">{label}</span> : label;

  return (
    <li
      className="contents"
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) panel.show(null);
      }}
    >
      {active ? (
        <Link {...props} href={`/${slug}`} prefetch={false}>
          {content}
        </Link>
      ) : (
        <button {...props} type="button">
          {content}
        </button>
      )}
      {frame && (
        <div
          aria-hidden="true"
          data-testid={`portal-shape-${slug}`}
          style={{
            ...tint(portal.colors),
            ...boxStyle(frame, WORLD),
            zIndex: opened ? 15 : rank,
          }}
          className={`${GROW} pointer-events-none absolute peer-focus-visible:[&_polygon]:[stroke:var(--at-accent)] peer-focus-visible:[&_polygon]:[stroke-width:3px] ${
            opened ? "scale-[1.12] drop-shadow-[0_12px_16px_#000]" : ""
          }`}
        >
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 size-full overflow-visible"
          >
            <polygon
              points={points.join(" ")}
              fill={opened ? portal.colors.sea : "transparent"}
              fillOpacity={0.6}
              stroke={opened ? portal.colors.accent : "transparent"}
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <div className="absolute inset-0" style={clipStyle(points)}>
            <div
              style={{ ...landMask(maskStyle(frame, WORLD)), backgroundColor: portal.colors.land }}
              className={`absolute inset-0 ${opened ? "brightness-125" : ""}`}
            />
          </div>
        </div>
      )}
      {/* Étiquette devant le calque ; ouvert, l'encart porte déjà le nom. */}
      {frame && (
        <div
          aria-hidden="true"
          style={{ ...tint(portal.colors), ...anchorStyle(portal.label, WORLD) }}
          className={`bg-bg/75 border-accent/50 pointer-events-none absolute z-[17] rounded border px-2 py-1 whitespace-nowrap motion-safe:transition-opacity ${
            opened ? "opacity-0" : ""
          }`}
        >
          {label}
        </div>
      )}
      {opened && <RegionPanel atlas={atlas} panel={panel} drawing={drawing} />}
    </li>
  );
}

/**
 * Carte du portail (maquette 08) : les atlas classés par région ou par religion. SVG statique, sans MapLibre : la page sert à choisir un atlas. Une carte ne
 * s'inverse pas en arabe.
 *
 * Souris : le survol ouvre l'encart, le clic ouvre l'atlas. Toucher : un appui ouvre l'encart,
 * son bouton ouvre l'atlas. Clavier : Tab parcourt les régions et leurs encarts, Échap ferme.
 */
export function PortalMap() {
  const t = useTranslations();
  const router = useRouter();
  const panel = useRegionPanel();
  const touch = useRef(false);
  const view = useSyncExternalStore(viewStore.subscribe, viewStore.get, () => "region" as View);
  const viewBox = `0 0 ${WORLD[2] - WORLD[0]} ${WORLD[3] - WORLD[1]}`;

  return (
    <div data-testid="portal-map" className="flex flex-1 flex-col">
      <div className="flex flex-wrap items-center justify-center gap-3 px-4 pb-3 text-sm">
        <div
          role="group"
          aria-label={t("portal.sortBy")}
          className="border-accent/60 bg-surface inline-flex rounded-md border p-1"
        >
          {(Object.keys(VIEWS) as View[]).map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={view === id}
              data-testid={`portal-view-${id}`}
              onClick={() => {
                panel.show(null);
                viewStore.set(id);
              }}
              className={`rounded px-4 py-1.5 motion-safe:transition-colors ${
                view === id
                  ? "bg-accent text-on-accent font-semibold"
                  : "text-muted hover:text-text"
              }`}
            >
              {t(`portal.view.${id}`)}
            </button>
          ))}
        </div>
        <Link
          href="/mondial"
          prefetch={false}
          data-testid="portal-world"
          className={`${primaryButton} text-sm`}
        >
          {t("atlases.mondial.name")} <span className="rtl:rotate-180">→</span>
        </Link>
      </div>
      {/* La carte prend la plus grande taille qui tient dans l'espace libre, sans déformation. */}
      <div className="relative min-h-96 flex-1">
        <div className="[container-type:size] absolute inset-0 flex items-center justify-center">
          <div
            data-testid="portal-canvas"
            className="relative shrink-0"
            style={{
              aspectRatio: MAP_RATIO,
              width: `min(100cqw, calc(100cqh * ${MAP_RATIO}))`,
            }}
          >
            <div aria-hidden="true" style={landMask()} className="bg-line absolute inset-0" />
            {DRAWING[view] === "area" && (
              <>
                <svg
                  aria-hidden="true"
                  viewBox={viewBox}
                  preserveAspectRatio="none"
                  style={landMask()}
                  className="pointer-events-none absolute inset-0 z-10 size-full"
                >
                  {AREAS[view].map(({ slug, path, portal }) => (
                    <path
                      key={slug}
                      id={`portal-area-${slug}`}
                      d={path}
                      fillRule="evenodd"
                      fill={panel.open === slug ? portal.colors.accent : portal.colors.land}
                      // Les autres aires s'atténuent quand un encart est ouvert.
                      fillOpacity={panel.open === slug ? 0.9 : panel.open ? 0.3 : 0.7}
                      stroke={portal.colors.line}
                      strokeWidth={0.4}
                      // Immobile au survol : seule la couleur change, l'étendue reste lisible.
                      className="motion-safe:transition-[fill,fill-opacity] motion-safe:duration-300"
                    />
                  ))}
                </svg>
                {/* Zones sensibles, immobiles pendant que le dessin grandit. */}
                <svg
                  aria-hidden="true"
                  viewBox={viewBox}
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 z-[16] size-full opacity-0"
                >
                  {AREAS[view].map(({ slug, status }) => (
                    <use
                      key={slug}
                      href={`#portal-area-${slug}`}
                      data-region={slug}
                      data-testid={`portal-area-${slug}`}
                      onPointerEnter={(e) => panel.enter(e, slug)}
                      onPointerLeave={panel.leave}
                      onPointerDown={(e) => {
                        touch.current = e.pointerType === "touch";
                      }}
                      onClick={() => {
                        // Au toucher, ou pour un atlas à venir, l'appui ouvre seulement l'encart.
                        if (touch.current || status !== "active") panel.show(slug);
                        else router.push(`/${slug}`);
                        touch.current = false;
                      }}
                      className="pointer-events-auto cursor-pointer"
                    />
                  ))}
                </svg>
              </>
            )}
            <ul key={view} aria-label={t(`portal.viewLabel.${view}`)}>
              {VIEWS[view].map((atlas, index) => (
                <RegionItem
                  key={atlas.slug}
                  atlas={atlas}
                  rank={RANKS[index] ?? 1}
                  panel={panel}
                  drawing={DRAWING[view]}
                />
              ))}
            </ul>
          </div>
        </div>
      </div>
      <p className="text-muted px-4 py-3 text-center text-xs">{t("portal.hint")}</p>
    </div>
  );
}
