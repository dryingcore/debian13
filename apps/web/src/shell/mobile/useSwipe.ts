import { useRef, type PointerEvent } from 'react';
import { classifySwipe, type SwipeDirection } from './swipe.ts';

/** Pointer handlers that report swipes; a tap (no swipe) calls `onTap`. */
export function useSwipe(onSwipe: (direction: SwipeDirection) => void, onTap?: () => void) {
  const start = useRef<{ x: number; y: number; t: number } | null>(null);
  return {
    onPointerDown: (event: PointerEvent) => {
      start.current = { x: event.clientX, y: event.clientY, t: event.timeStamp };
    },
    onPointerUp: (event: PointerEvent) => {
      const from = start.current;
      start.current = null;
      if (!from) return;
      const direction = classifySwipe(from, {
        x: event.clientX,
        y: event.clientY,
        t: event.timeStamp,
      });
      if (direction) onSwipe(direction);
      else if (Math.hypot(event.clientX - from.x, event.clientY - from.y) < 10) onTap?.();
    },
  };
}
