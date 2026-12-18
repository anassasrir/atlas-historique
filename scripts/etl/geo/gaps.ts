/**
 * Audit des vides de la carte (`pnpm etl:audit-gaps`) : terres proches des territoires de l'atlas
 * qu'aucun territoire, voisin ni zone ne couvre une année donnée. Demande de l'utilisateur
 * (2026-12-13) : tout voisin du monde musulman doit être nommé, même non musulman, et aucun pouvoir
 * ne doit « disparaître » entre deux autres (Maghreb après 740, AV-3-037).
 *
 * Méthode : grille de cases d'un degré ; une case est vide si son centre est sur terre, à moins de
 * `reach` cases d'un territoire de l'atlas, et hors de toute forme. Les cases vides voisines forment
 * une tache ; une tache qui recouvre celle de la décennie précédente la prolonge.
 */

type Position = number[];
export type Geometry =
  | { type: "Polygon"; coordinates: Position[][] }
  | { type: "MultiPolygon"; coordinates: Position[][][] };

export interface Shape {
  geometry: Geometry;
  from: number;
  to: number;
  /** Nom affiché dans le rapport. */
  name: string;
  /** Territoire de l'atlas (sinon voisin ou zone d'un voisin). */
  atlas: boolean;
}

type Box = [number, number, number, number];

export function bboxOf(geometry: Geometry): Box {
  const box: Box = [Infinity, Infinity, -Infinity, -Infinity];
  const rings = geometry.type === "Polygon" ? geometry.coordinates : geometry.coordinates.flat();
  for (const ring of rings)
    for (const [x, y] of ring) {
      if (x! < box[0]) box[0] = x!;
      if (y! < box[1]) box[1] = y!;
      if (x! > box[2]) box[2] = x!;
      if (y! > box[3]) box[3] = y!;
    }
  return box;
}

/** Point dans la forme (règle pair-impair sur tous les anneaux, trous compris). */
export function contains(geometry: Geometry, x: number, y: number): boolean {
  const rings = geometry.type === "Polygon" ? geometry.coordinates : geometry.coordinates.flat();
  let inside = false;
  for (const ring of rings)
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, yi] = ring[i]!;
      const [xj, yj] = ring[j]!;
      if (yi! > y !== yj! > y && x < ((xj! - xi!) * (y - yi!)) / (yj! - yi!) + xi!)
        inside = !inside;
    }
  return inside;
}

/** Index de formes avec leur boîte, pour ne tester que les candidates. */
export function indexShapes<T extends { geometry: Geometry }>(shapes: readonly T[]) {
  return shapes.map((s) => ({ shape: s, box: bboxOf(s.geometry) }));
}

export function covering<T extends { geometry: Geometry }>(
  index: readonly { shape: T; box: Box }[],
  x: number,
  y: number,
): T | undefined {
  for (const { shape, box } of index)
    if (x >= box[0] && x <= box[2] && y >= box[1] && y <= box[3] && contains(shape.geometry, x, y))
      return shape;
  return undefined;
}

export interface Grid {
  /** Coin sud-ouest et taille, en degrés. */
  west: number;
  south: number;
  cols: number;
  rows: number;
  /** Case sur terre. */
  land: boolean[];
}

/** Grille d'un degré sur la zone, cases dont le centre est sur terre. */
export function landGrid(land: readonly { geometry: Geometry }[], area: Box): Grid {
  const [west, south, east, north] = area;
  const cols = east - west;
  const rows = north - south;
  const index = indexShapes(land);
  const cells: boolean[] = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      cells.push(covering(index, west + c + 0.5, south + r + 0.5) !== undefined);
  return { west, south, cols, rows, land: cells };
}

export interface Blot {
  cells: number[];
  /** Centre (moyenne des cases), en degrés. */
  lon: number;
  lat: number;
  /** Noms des formes qui bordent la tache. */
  around: string[];
}

/** Taches vides d'une année : cases de terre près de l'atlas, couvertes par aucune forme. */
export function blotsAt(
  grid: Grid,
  shapes: readonly Shape[],
  year: number,
  { reach = 4, minCells = 6 } = {},
): Blot[] {
  const active = indexShapes(shapes.filter((s) => s.from <= year && year <= s.to));
  const { cols, rows } = grid;
  const owner: (Shape | undefined)[] = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      owner.push(
        grid.land[i] ? covering(active, grid.west + c + 0.5, grid.south + r + 0.5) : undefined,
      );
    }
  // Proximité de l'atlas : dilatation des cases de l'atlas de `reach` cases.
  const near = new Array<boolean>(cols * rows).fill(false);
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      if (owner[r * cols + c]?.atlas)
        for (let dr = -reach; dr <= reach; dr++)
          for (let dc = -reach; dc <= reach; dc++) {
            const rr = r + dr;
            const cc = c + dc;
            if (rr >= 0 && rr < rows && cc >= 0 && cc < cols) near[rr * cols + cc] = true;
          }
  const empty = (i: number) => grid.land[i] && near[i] && !owner[i];
  const seen = new Set<number>();
  const blots: Blot[] = [];
  for (let start = 0; start < cols * rows; start++) {
    if (!empty(start) || seen.has(start)) continue;
    const cells: number[] = [];
    const around = new Set<string>();
    const stack = [start];
    seen.add(start);
    while (stack.length) {
      const i = stack.pop()!;
      cells.push(i);
      const r = Math.floor(i / cols);
      const c = i % cols;
      for (const [dr, dc] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ] as const) {
        const rr = r + dr;
        const cc = c + dc;
        if (rr < 0 || rr >= rows || cc < 0 || cc >= cols) continue;
        const j = rr * cols + cc;
        const o = owner[j];
        if (o) around.add(o.name);
        if (empty(j) && !seen.has(j)) {
          seen.add(j);
          stack.push(j);
        }
      }
    }
    if (cells.length < minCells) continue;
    const lon = cells.reduce((s, i) => s + (i % cols), 0) / cells.length + grid.west + 0.5;
    const lat =
      cells.reduce((s, i) => s + Math.floor(i / cols), 0) / cells.length + grid.south + 0.5;
    blots.push({ cells, lon, lat, around: [...around].sort() });
  }
  return blots;
}

export interface Gap {
  from: number;
  to: number;
  /** Plus grande étendue de la tache, en cases d'un degré. */
  maxCells: number;
  lon: number;
  lat: number;
  around: string[];
}

/**
 * Suit les taches d'une année à l'autre : une tache qui partage au moins une case avec une tache de
 * l'année précédente la prolonge ; sinon un nouveau vide commence.
 */
export function trackGaps(byYear: readonly { year: number; blots: readonly Blot[] }[]): Gap[] {
  const done: Gap[] = [];
  let open: { gap: Gap; cells: Set<number> }[] = [];
  for (const { year, blots } of byYear) {
    const next: { gap: Gap; cells: Set<number> }[] = [];
    for (const blot of blots) {
      const prev = open.find((o) => blot.cells.some((c) => o.cells.has(c)));
      if (prev && !next.some((n) => n.gap === prev.gap)) {
        const g = prev.gap;
        g.to = year;
        if (blot.cells.length > g.maxCells) {
          g.maxCells = blot.cells.length;
          g.lon = blot.lon;
          g.lat = blot.lat;
        }
        g.around = [...new Set([...g.around, ...blot.around])].sort();
        next.push({ gap: g, cells: new Set(blot.cells) });
      } else {
        const gap: Gap = {
          from: year,
          to: year,
          maxCells: blot.cells.length,
          lon: blot.lon,
          lat: blot.lat,
          around: blot.around,
        };
        next.push({ gap, cells: new Set(blot.cells) });
      }
    }
    for (const o of open) if (!next.some((n) => n.gap === o.gap)) done.push(o.gap);
    open = next;
  }
  done.push(...open.map((o) => o.gap));
  return done;
}

/** Rapport Markdown, vides les plus importants d'abord (étendue × durée). */
export function renderGaps(
  gaps: readonly Gap[],
  step: number,
  limit = 120,
  atlas = "musulman",
): string {
  const weight = (g: Gap) => g.maxCells * (g.to - g.from + step);
  const rows = [...gaps].sort((a, b) => weight(b) - weight(a)).slice(0, limit);
  const lines = [
    "# Vides de la carte (audit automatique)",
    "",
    "Généré par `pnpm etl:audit-gaps` : ne pas modifier à la main.",
    "",
    `Terres à moins de 4 degrés d'un territoire de l'atlas qu'aucune forme (dynastie, voisin, zone reconstituée) ne couvre, relevées tous les ${step} ans sur une grille d'un degré. Une case vaut environ 10 000 km². Les vides les plus étendus et les plus durables d'abord ; un vide n'est pas toujours une erreur (désert, steppe sans État), mais chacun doit être justifié ou comblé : voir le journal AV.`,
    "",
    `${gaps.length} vides relevés ; ${rows.length} affichés.`,
    "",
    "| Années | Cases (max) | Centre | Bordé par | Voir |",
    "| --- | --: | --- | --- | --- |",
    ...rows.map(
      (g) =>
        `| ${g.from === g.to ? g.from : `${g.from}-${g.to}`} | ${g.maxCells} | ${g.lon.toFixed(1)}, ${g.lat.toFixed(1)} | ${g.around.slice(0, 6).join(", ") || "—"} | [carte](/fr/${atlas}?annee=${g.from}&z=5&c=${g.lon.toFixed(1)},${g.lat.toFixed(1)}) |`,
    ),
    "",
  ];
  return lines.join("\n");
}
