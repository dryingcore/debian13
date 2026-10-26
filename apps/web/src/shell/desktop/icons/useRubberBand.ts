import { useState, type PointerEvent } from 'react';

export interface Band {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Rectangle selection on the desktop background; reports the band while dragging. */
export function useRubberBand(onChange: (band: Band) => void, onStart: () => void) {
  const [band, setBand] = useState<Band | null>(null);
  const [origin, setOrigin] = useState<{ x: number; y: number } | null>(null);

  const handlers = {
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      if (event.button !== 0 || event.target !== event.currentTarget) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      setOrigin({ x: event.clientX, y: event.clientY });
      onStart();
    },
    onPointerMove: (event: PointerEvent<HTMLElement>) => {
      if (!origin) return;
      const next = {
        x: Math.min(origin.x, event.clientX),
        y: Math.min(origin.y, event.clientY),
        width: Math.abs(event.clientX - origin.x),
        height: Math.abs(event.clientY - origin.y),
      };
      setBand(next);
      onChange(next);
    },
    onPointerUp: () => {
      setOrigin(null);
      setBand(null);
    },
  };
  return { band, handlers };
}

export const intersects = (a: Band, b: DOMRect) =>
  a.x < b.right && a.x + a.width > b.left && a.y < b.bottom && a.y + a.height > b.top;
