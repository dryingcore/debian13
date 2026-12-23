export type SwipeDirection = 'up' | 'down' | 'left' | 'right';

export interface SwipePoint {
  x: number;
  y: number;
  /** Timestamp in ms. */
  t: number;
}

export const SWIPE_MIN_DISTANCE = 40;
export const SWIPE_MAX_DURATION = 800;

/** Direction of a quick gesture along its dominant axis, or null for taps/slow drags. */
export function classifySwipe(start: SwipePoint, end: SwipePoint): SwipeDirection | null {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  if (end.t - start.t > SWIPE_MAX_DURATION) return null;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_MIN_DISTANCE) return null;
  if (Math.abs(dy) >= Math.abs(dx)) return dy < 0 ? 'up' : 'down';
  return dx < 0 ? 'left' : 'right';
}
