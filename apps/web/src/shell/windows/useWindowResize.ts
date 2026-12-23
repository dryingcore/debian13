import type { Rect } from '@portfolio/kernel';
import { useRef, type PointerEvent, type RefObject } from 'react';
import { useKernel } from '../../platform/hooks.ts';
import { resizeRect, type ResizeEdge } from './resize.ts';

/** Resizes through edge handles: styles are applied directly while dragging, committed on release. */
export function useWindowResize(windowId: string, frameRef: RefObject<HTMLElement | null>) {
  const kernel = useKernel();
  const active = useRef<{
    edge: ResizeEdge;
    startX: number;
    startY: number;
    origin: Rect;
    last: Rect;
  } | null>(null);

  const apply = (rect: Rect) => {
    const frame = frameRef.current;
    if (!frame) return;
    frame.style.left = `${String(rect.x)}px`;
    frame.style.top = `${String(rect.y)}px`;
    frame.style.width = `${String(rect.width)}px`;
    frame.style.height = `${String(rect.height)}px`;
  };

  return (edge: ResizeEdge) => ({
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      const model = kernel.windows.store.getState().windows[windowId];
      if (!model || event.button !== 0) return;
      event.stopPropagation();
      event.currentTarget.setPointerCapture(event.pointerId);
      active.current = {
        edge,
        startX: event.clientX,
        startY: event.clientY,
        origin: model.bounds,
        last: model.bounds,
      };
    },
    onPointerMove: (event: PointerEvent<HTMLElement>) => {
      const state = active.current;
      const model = kernel.windows.store.getState().windows[windowId];
      if (!state || !model) return;
      state.last = resizeRect(
        state.origin,
        state.edge,
        event.clientX - state.startX,
        event.clientY - state.startY,
        model.minSize,
      );
      apply(state.last);
    },
    onPointerUp: () => {
      const state = active.current;
      active.current = null;
      if (!state) return;
      kernel.windows.resize(windowId, state.last);
      // The kernel may clamp the rect; React will not rewrite styles whose props did not change.
      const committed = kernel.windows.store.getState().windows[windowId]?.bounds;
      if (committed) apply(committed);
    },
  });
}
