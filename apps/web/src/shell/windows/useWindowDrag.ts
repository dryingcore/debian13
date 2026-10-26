import { snapZone, type Rect } from '@portfolio/kernel';
import { useRef, useState, type PointerEvent, type RefObject } from 'react';
import { useKernel } from '../../platform/hooks.ts';

export type SnapTarget = 'maximize' | 'left' | 'right' | null;

const DRAG_THRESHOLD = 4;

/**
 * Drags a window by its header. While dragging only a CSS transform is applied to the element;
 * the kernel receives the final position (or snap) on pointer up.
 */
export function useWindowDrag(windowId: string, frameRef: RefObject<HTMLElement | null>) {
  const kernel = useKernel();
  const [snap, setSnap] = useState<SnapTarget>(null);
  const drag = useRef<{
    startX: number;
    startY: number;
    origin: Rect;
    moved: boolean;
    snap: SnapTarget;
  } | null>(null);

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    if (event.button !== 0 || (event.target as HTMLElement).closest('button')) return;
    const model = kernel.windows.store.getState().windows[windowId];
    if (!model) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {
      startX: event.clientX,
      startY: event.clientY,
      origin: model.bounds,
      moved: false,
      snap: null,
    };
  };

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    const state = drag.current;
    const frame = frameRef.current;
    if (!state || !frame) return;
    const dx = event.clientX - state.startX;
    const dy = event.clientY - state.startY;
    if (!state.moved) {
      if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
      state.moved = true;
      const model = kernel.windows.store.getState().windows[windowId];
      if (model && model.state !== 'normal') {
        // Pull a maximized/tiled window out under the cursor, keeping the grab point proportional.
        const ratio = (state.startX - model.bounds.x) / model.bounds.width;
        kernel.windows.restore(windowId);
        const restored = kernel.windows.store.getState().windows[windowId]?.bounds ?? model.bounds;
        const x = state.startX - ratio * restored.width;
        kernel.windows.move(windowId, x, model.bounds.y);
        state.origin = kernel.windows.store.getState().windows[windowId]?.bounds ?? restored;
      }
    }
    frame.style.transform = `translate(${String(dx)}px, ${String(dy)}px)`;
    const zone = snapZone(
      { x: event.clientX, y: event.clientY },
      kernel.windows.store.getState().workArea,
    );
    if (zone !== state.snap) {
      state.snap = zone;
      setSnap(zone);
    }
  };

  const onPointerUp = (event: PointerEvent<HTMLElement>) => {
    const state = drag.current;
    drag.current = null;
    const frame = frameRef.current;
    if (!state?.moved || !frame) return;
    frame.style.transform = '';
    setSnap(null);
    if (state.snap === 'maximize') kernel.windows.maximize(windowId);
    else if (state.snap) kernel.windows.tile(windowId, state.snap);
    else {
      kernel.windows.move(
        windowId,
        state.origin.x + event.clientX - state.startX,
        state.origin.y + event.clientY - state.startY,
      );
    }
  };

  return {
    snap,
    handlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp },
  };
}
