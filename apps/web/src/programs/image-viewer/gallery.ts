import type { Stat } from '@portfolio/kernel';

const byName = (a: Stat, b: Stat) =>
  a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' });

/** Image files next to `current` (natural name order) and the position of `current` among them. */
export function siblingImages(
  entries: readonly Stat[],
  current: string,
): { list: string[]; index: number } {
  const list = entries
    .filter((e) => e.kind === 'file' && e.mime.startsWith('image/'))
    .sort(byName)
    .map((e) => e.path);
  return { list, index: Math.max(0, list.indexOf(current)) };
}

/** Moves one position, wrapping around. */
export function step(index: number, length: number, dir: 1 | -1): number {
  return (index + dir + length) % length;
}
