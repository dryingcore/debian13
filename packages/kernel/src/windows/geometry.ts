import type { Rect, Size } from './types.ts';

/** Pixels of a window that must stay inside the work area so it can be grabbed. */
export const MIN_VISIBLE = 48;
export const CASCADE_STEP = 32;
export const SNAP_THRESHOLD = 8;

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

export function clampToWorkArea(rect: Rect, area: Rect): Rect {
  return {
    ...rect,
    x: clamp(rect.x, area.x - rect.width + MIN_VISIBLE, area.x + area.width - MIN_VISIBLE),
    y: clamp(rect.y, area.y, area.y + area.height - MIN_VISIBLE),
  };
}

export function fitSize(size: Size, minSize: Size, area: Rect): Size {
  return {
    width: Math.max(minSize.width, Math.min(size.width, area.width)),
    height: Math.max(minSize.height, Math.min(size.height, area.height)),
  };
}

export function cascadePosition(
  existing: readonly Rect[],
  size: Size,
  area: Rect,
): { x: number; y: number } {
  const centered = {
    x: area.x + Math.round((area.width - size.width) / 2),
    y: area.y + Math.round((area.height - size.height) / 2),
  };
  let candidate = centered;
  for (let i = 0; i <= existing.length; i++) {
    if (!existing.some((r) => r.x === candidate.x && r.y === candidate.y)) return candidate;
    candidate = { x: candidate.x + CASCADE_STEP, y: candidate.y + CASCADE_STEP };
    const overflows =
      candidate.x + size.width > area.x + area.width ||
      candidate.y + size.height > area.y + area.height;
    if (overflows) candidate = { x: area.x, y: area.y };
  }
  return candidate;
}

export function snapZone(
  pointer: { x: number; y: number },
  area: Rect,
): 'maximize' | 'left' | 'right' | null {
  if (pointer.y <= area.y + SNAP_THRESHOLD) return 'maximize';
  if (pointer.x <= area.x + SNAP_THRESHOLD) return 'left';
  if (pointer.x >= area.x + area.width - SNAP_THRESHOLD) return 'right';
  return null;
}

export function tiledRect(side: 'left' | 'right', area: Rect): Rect {
  const half = Math.floor(area.width / 2);
  return side === 'left'
    ? { x: area.x, y: area.y, width: half, height: area.height }
    : { x: area.x + half, y: area.y, width: area.width - half, height: area.height };
}
