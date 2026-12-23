export const ZOOM_STEPS = [0.5, 0.75, 1, 1.25, 1.5, 2, 3] as const;
const MIN_ZOOM = 0.5;
const MAX_ZOOM = 3;

/** Next zoom step up (1) or down (-1) from any value, clamped to the available steps. */
export function nextZoom(current: number, dir: 1 | -1): number {
  if (dir === 1) return ZOOM_STEPS.find((step) => step > current + 1e-9) ?? MAX_ZOOM;
  return [...ZOOM_STEPS].reverse().find((step) => step < current - 1e-9) ?? MIN_ZOOM;
}

/** Scale that makes a page of `pageWidth` (CSS px at scale 1) fill `containerWidth`. */
export function fitWidthScale(pageWidth: number, containerWidth: number): number {
  if (pageWidth <= 0 || containerWidth <= 0) return 1;
  return containerWidth / pageWidth;
}

/** The zoom level on screen: in fit mode, the scale the page was last rendered at. */
export function resolveZoom(scale: number | 'fit', fitScale: number): number {
  return scale === 'fit' ? fitScale : scale;
}
