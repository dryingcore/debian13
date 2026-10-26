export interface Cell {
  col: number;
  row: number;
}

export const CELL_WIDTH = 104;
export const CELL_HEIGHT = 108;
export const ICONS_CONFIG = '.config/desktop-icons.json';

/** Keeps valid saved cells, then fills free cells top-to-bottom, left-to-right. */
export function layoutIcons(
  names: readonly string[],
  saved: Readonly<Record<string, Cell>>,
  rows: number,
): Record<string, Cell> {
  const result: Record<string, Cell> = {};
  const taken = new Set<string>();
  const key = (cell: Cell) => `${String(cell.col)}:${String(cell.row)}`;
  for (const name of names) {
    const cell = saved[name];
    if (cell && cell.row < rows && cell.col >= 0 && cell.row >= 0 && !taken.has(key(cell))) {
      result[name] = cell;
      taken.add(key(cell));
    }
  }
  let next = 0;
  for (const name of names) {
    if (result[name]) continue;
    let cell: Cell;
    do {
      cell = { col: Math.floor(next / rows), row: next % rows };
      next++;
    } while (taken.has(key(cell)));
    result[name] = cell;
    taken.add(key(cell));
  }
  return result;
}

/** Grid cell under a point, relative to the grid origin. */
export function cellAt(point: { x: number; y: number }, origin: { x: number; y: number }): Cell {
  return {
    col: Math.max(0, Math.floor((point.x - origin.x) / CELL_WIDTH)),
    row: Math.max(0, Math.floor((point.y - origin.y) / CELL_HEIGHT)),
  };
}
