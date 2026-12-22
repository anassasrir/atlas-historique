/**
 * Aire durable d'un atlas : les terres que ses pouvoirs ont tenues assez longtemps. L'étendue
 * maximale de toute l'histoire serait trop large (la Horde d'or atteint l'océan Arctique) ; une
 * liste de pays actuels serait un anachronisme.
 *
 * Calcul sur une grille : pour chaque pas de temps, les cases couvertes par un territoire sont
 * comptées une fois, même si plusieurs pouvoirs s'y superposent.
 */
export interface Holding {
  from: number;
  to: number;
  /** Anneaux de tous les polygones (règle pair-impair : les trous sont exclus). */
  rings: number[][][];
}

export interface Grid {
  /** Côté d'une case, en degrés. */
  step: number;
  columns: number;
  rows: number;
}

export function worldGrid(step: number): Grid {
  return { step, columns: Math.round(360 / step), rows: Math.round(180 / step) };
}

/** Cases dont le centre est dans les anneaux (balayage ligne à ligne). */
export function coveredCells(rings: number[][][], grid: Grid): number[] {
  const crossings = new Map<number, number[]>();
  const rowAt = (lat: number) => (lat + 90) / grid.step - 0.5;
  for (const ring of rings)
    for (let i = 0; i + 1 < ring.length; i++) {
      const [x1 = 0, y1 = 0] = ring[i]!;
      const [x2 = 0, y2 = 0] = ring[i + 1]!;
      if (y1 === y2) continue;
      const first = Math.ceil(rowAt(Math.min(y1, y2)));
      for (let row = first; row < rowAt(Math.max(y1, y2)); row++) {
        const lat = (row + 0.5) * grid.step - 90;
        const lon = x1 + ((lat - y1) / (y2 - y1)) * (x2 - x1);
        crossings.set(row, [...(crossings.get(row) ?? []), lon]);
      }
    }
  const cells: number[] = [];
  for (const [row, lons] of crossings) {
    lons.sort((a, b) => a - b);
    for (let i = 0; i + 1 < lons.length; i += 2) {
      const start = Math.max(0, Math.ceil((lons[i]! + 180) / grid.step - 0.5));
      const end = Math.min(grid.columns, (lons[i + 1]! + 180) / grid.step - 0.5);
      for (let column = start; column < end; column++) cells.push(row * grid.columns + column);
    }
  }
  return cells;
}

/**
 * Cases tenues au moins `minYears` ans, par pas de `every` ans entre `start` et `end`, et cases
 * tenues à la dernière année (États actuels : le Sahara n'a guère connu d'État avant eux).
 */
export function lastingCells(
  holdings: readonly Holding[],
  grid: Grid,
  { start, end, every, minYears }: { start: number; end: number; every: number; minYears: number },
): Set<number> {
  const years = new Map<number, number>();
  const cells = new Map<Holding, number[]>();
  for (let year = start; year <= end; year += every) {
    const held = new Set<number>();
    for (const holding of holdings) {
      if (year < holding.from || year > holding.to) continue;
      const covered = cells.get(holding) ?? coveredCells(holding.rings, grid);
      cells.set(holding, covered);
      for (const cell of covered) held.add(cell);
    }
    for (const cell of held)
      years.set(cell, year + every > end ? minYears : (years.get(cell) ?? 0) + every);
  }
  return new Set([...years].filter(([, total]) => total >= minYears).map(([cell]) => cell));
}

/**
 * Cases en rectangles, une suite de cases voisines par ligne, élargis de `margin` degrés : la
 * côte est débordée, le masque des terres la redessine ensuite.
 */
export function cellRectangles(cells: ReadonlySet<number>, grid: Grid, margin = 0): number[][][] {
  const rectangles: number[][][] = [];
  for (let row = 0; row < grid.rows; row++) {
    let start = -1;
    for (let column = 0; column <= grid.columns; column++) {
      const inside = column < grid.columns && cells.has(row * grid.columns + column);
      if (inside && start < 0) start = column;
      if (inside || start < 0) continue;
      const west = start * grid.step - 180 - margin;
      const east = column * grid.step - 180 + margin;
      const south = row * grid.step - 90 - margin;
      const north = (row + 1) * grid.step - 90 + margin;
      rectangles.push([
        [west, south],
        [west, north],
        [east, north],
        [east, south],
        [west, south],
      ]);
      start = -1;
    }
  }
  return rectangles;
}

/**
 * Place de l'encart d'une aire sur la carte du portail : le rectangle `size` (degrés) qui en
 * recouvre le moins de cases, au plus près d'elle, sans sortir de `world`. Renvoie son coin
 * nord-ouest. Même règle pour toutes les aires : l'encart s'ouvre à côté, sans la cacher.
 */
export function panelSpot(
  cells: ReadonlySet<number>,
  grid: Grid,
  world: readonly [west: number, south: number, east: number, north: number],
  size: readonly [width: number, height: number],
): [lon: number, lat: number] {
  // Sommes cumulées : nombre de cases de l'aire dans un rectangle en temps constant.
  const sums = new Float64Array((grid.columns + 1) * (grid.rows + 1));
  const at = (column: number, row: number) => sums[row * (grid.columns + 1) + column]!;
  for (let row = 0; row < grid.rows; row++)
    for (let column = 0; column < grid.columns; column++)
      sums[(row + 1) * (grid.columns + 1) + column + 1] =
        (cells.has(row * grid.columns + column) ? 1 : 0) +
        at(column, row + 1) +
        at(column + 1, row) -
        at(column, row);
  const columnOf = (lon: number) => Math.round((lon + 180) / grid.step);
  const rowOf = (lat: number) => Math.round((lat + 90) / grid.step);
  const inside = (west: number, south: number, east: number, north: number) => {
    const [c1, c2, r1, r2] = [columnOf(west), columnOf(east), rowOf(south), rowOf(north)];
    return at(c2, r2) - at(c1, r2) - at(c2, r1) + at(c1, r1);
  };

  let [minLon, minLat, maxLon, maxLat, sumLon, sumLat] = [180, 90, -180, -90, 0, 0];
  for (const cell of cells) {
    const lon = (cell % grid.columns) * grid.step - 180 + grid.step / 2;
    const lat = Math.floor(cell / grid.columns) * grid.step - 90 + grid.step / 2;
    [minLon, maxLon] = [Math.min(minLon, lon), Math.max(maxLon, lon)];
    [minLat, maxLat] = [Math.min(minLat, lat), Math.max(maxLat, lat)];
    [sumLon, sumLat] = [sumLon + lon, sumLat + lat];
  }
  const [centerLon, centerLat] = [sumLon / cells.size, sumLat / cells.size];

  const [width, height] = size;
  let best: [number, number] = [world[0], world[3]];
  let bestCost = Infinity;
  for (let west = world[0]; west + width <= world[2]; west += grid.step)
    for (let north = world[3]; north - height >= world[1]; north -= grid.step) {
      const [east, south] = [west + width, north - height];
      // Écart entre l'encart et le rectangle englobant de l'aire (nul s'ils se touchent).
      const dx = Math.max(0, minLon - east, west - maxLon);
      const dy = Math.max(0, minLat - north, south - maxLat);
      const near = Math.hypot(west + width / 2 - centerLon, north - height / 2 - centerLat);
      const cost = inside(west, south, east, north) * 1000 + Math.hypot(dx, dy) * 10 + near;
      if (cost < bestCost) [best, bestCost] = [[west, north], cost];
    }
  return best;
}
