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

export const MIN_ZOOM = 0.25;
export const MAX_ZOOM = 8;

/** Scale at which the image is shown in fit mode (100% before it loads). */
export function fitRatio(size: { shownWidth: number; naturalWidth: number }): number {
  return size.naturalWidth > 0 && size.shownWidth > 0 ? size.shownWidth / size.naturalWidth : 1;
}

/**
 * Next zoom level from the one on screen. `fit` is the fit-mode scale, measured while the image
 * was fitted and kept afterwards (a CSS transform does not change the measured width). The
 * lower bound never exceeds it, so zooming out can never make the image bigger.
 */
export function zoomFrom(zoom: number | 'fit', fit: number, factor: number): number {
  const base = zoom === 'fit' ? fit : zoom;
  return Math.min(MAX_ZOOM, Math.max(Math.min(MIN_ZOOM, fit), base * factor));
}
