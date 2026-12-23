import { createStore, type StoreApi } from 'zustand/vanilla';
import type { EventBus } from '../events/bus.ts';
import type { KernelEvents } from '../events/kernel-events.ts';
import { cascadePosition, clampToWorkArea, fitSize, tiledRect } from './geometry.ts';
import type { OpenWindowInput, Rect, WindowModel, WindowState, WindowsState } from './types.ts';

export interface WindowManager {
  store: StoreApi<WindowsState>;
  open(input: OpenWindowInput): WindowModel;
  focus(id: string): void;
  move(id: string, x: number, y: number): void;
  resize(id: string, bounds: Rect): void;
  minimize(id: string): void;
  maximize(id: string): void;
  restore(id: string): void;
  toggleMaximize(id: string): void;
  tile(id: string, side: 'left' | 'right'): void;
  setFullscreen(id: string, on: boolean): void;
  setTitle(id: string, title: string): void;
  close(id: string): void;
  setWorkArea(rect: Rect): void;
  byPid(pid: number): WindowModel | undefined;
}

export interface WindowManagerDeps {
  bus: EventBus<KernelEvents>;
  workArea: Rect;
  idFactory?: () => string;
}

/** Bounds a window occupies for a given state in a given work area. */
function boundsFor(model: WindowModel, state: WindowState, area: Rect): Rect {
  switch (state) {
    case 'maximized':
    case 'fullscreen':
      return { ...area };
    case 'tiledLeft':
      return tiledRect('left', area);
    case 'tiledRight':
      return tiledRect('right', area);
    default:
      return model.bounds;
  }
}

export function createWindowManager(deps: WindowManagerDeps): WindowManager {
  let counter = 0;
  const nextId = deps.idFactory ?? (() => `w${String(++counter)}`);
  const store = createStore<WindowsState>(() => ({
    windows: {},
    order: [],
    focusedId: null,
    workArea: deps.workArea,
  }));

  const get = (id: string) => store.getState().windows[id];

  const update = (id: string, patch: (w: WindowModel, s: WindowsState) => Partial<WindowModel>) => {
    store.setState((s) => {
      const current = s.windows[id];
      if (!current) return s;
      return { windows: { ...s.windows, [id]: { ...current, ...patch(current, s) } } };
    });
  };

  const topVisible = (s: WindowsState, excluding?: string) =>
    [...s.order].reverse().find((id) => id !== excluding && s.windows[id]?.state !== 'minimized') ??
    null;

  const setFocus = (focusedId: string | null) => {
    if (store.getState().focusedId === focusedId) return;
    store.setState({ focusedId });
    deps.bus.emit('window:focused', { windowId: focusedId });
  };

  /** Leaves `normal` remembering where to come back to. */
  const enter = (id: string, state: Exclude<WindowState, 'normal' | 'minimized'>) => {
    update(id, (w, s) => ({
      restoreBounds: w.state === 'normal' ? w.bounds : w.restoreBounds,
      state,
      bounds: boundsFor(w, state, s.workArea),
    }));
  };

  const backToNormal = (id: string) => {
    update(id, (w, s) => ({
      state: 'normal',
      bounds: clampToWorkArea(w.restoreBounds, s.workArea),
    }));
  };

  const manager: WindowManager = {
    store,

    open(input) {
      const s = store.getState();
      const size = fitSize(input.size, input.minSize, s.workArea);
      const existing = Object.values(s.windows)
        .filter((w) => w.state === 'normal')
        .map((w) => w.bounds);
      const bounds = { ...cascadePosition(existing, size, s.workArea), ...size };
      const model: WindowModel = {
        id: nextId(),
        pid: input.pid,
        appId: input.appId,
        title: input.title,
        icon: input.icon,
        bounds,
        restoreBounds: bounds,
        state: 'normal',
        stateBeforeMinimize: 'normal',
        minSize: input.minSize,
      };
      store.setState({
        windows: { ...s.windows, [model.id]: model },
        order: [...s.order, model.id],
      });
      deps.bus.emit('window:opened', { windowId: model.id });
      setFocus(model.id);
      return model;
    },

    focus(id) {
      const w = get(id);
      if (!w) return;
      if (w.state === 'minimized') {
        manager.restore(id);
        return;
      }
      store.setState((s) => ({ order: [...s.order.filter((o) => o !== id), id] }));
      setFocus(id);
    },

    move(id, x, y) {
      update(id, (w, s) => {
        if (w.state !== 'normal') return {};
        const bounds = clampToWorkArea({ ...w.bounds, x, y }, s.workArea);
        return { bounds, restoreBounds: bounds };
      });
    },

    resize(id, rect) {
      update(id, (w, s) => {
        // A top edge dragged above the work area stops there; the bottom edge stays put.
        const overflow = Math.max(0, s.workArea.y - rect.y);
        const bounds = clampToWorkArea(
          {
            ...rect,
            y: rect.y + overflow,
            width: Math.max(rect.width, w.minSize.width),
            height: Math.max(rect.height - overflow, w.minSize.height),
          },
          s.workArea,
        );
        return { state: 'normal', bounds, restoreBounds: bounds };
      });
    },

    minimize(id) {
      const w = get(id);
      if (!w || w.state === 'minimized') return;
      update(id, () => ({
        state: 'minimized',
        stateBeforeMinimize: w.state as WindowModel['stateBeforeMinimize'],
      }));
      if (store.getState().focusedId === id) setFocus(topVisible(store.getState(), id));
    },

    maximize(id) {
      enter(id, 'maximized');
    },

    restore(id) {
      const w = get(id);
      if (!w) return;
      if (w.state === 'minimized') {
        const previous = w.stateBeforeMinimize;
        update(id, (m, s) => ({ state: previous, bounds: boundsFor(m, previous, s.workArea) }));
        store.setState((s) => ({ order: [...s.order.filter((o) => o !== id), id] }));
        setFocus(id);
        return;
      }
      if (w.state !== 'normal') backToNormal(id);
    },

    toggleMaximize(id) {
      if (get(id)?.state === 'maximized') backToNormal(id);
      else enter(id, 'maximized');
    },

    tile(id, side) {
      enter(id, side === 'left' ? 'tiledLeft' : 'tiledRight');
    },

    setFullscreen(id, on) {
      if (on) enter(id, 'fullscreen');
      else if (get(id)?.state === 'fullscreen') backToNormal(id);
    },

    setTitle(id, title) {
      update(id, () => ({ title }));
    },

    close(id) {
      if (!get(id)) return;
      store.setState((s) => {
        const windows = Object.fromEntries(Object.entries(s.windows).filter(([key]) => key !== id));
        return { windows, order: s.order.filter((o) => o !== id) };
      });
      deps.bus.emit('window:closed', { windowId: id });
      if (store.getState().focusedId === id) setFocus(topVisible(store.getState()));
    },

    setWorkArea(rect) {
      store.setState((s) => {
        const windows: Record<string, WindowModel> = {};
        for (const [id, w] of Object.entries(s.windows)) {
          const fitted = { ...w.restoreBounds, ...fitSize(w.restoreBounds, w.minSize, rect) };
          const restoreBounds = clampToWorkArea(fitted, rect);
          const visibleState = w.state === 'minimized' ? w.stateBeforeMinimize : w.state;
          const bounds =
            visibleState === 'normal' ? restoreBounds : boundsFor(w, visibleState, rect);
          windows[id] = { ...w, restoreBounds, bounds };
        }
        return { windows, workArea: rect };
      });
    },

    byPid(pid) {
      return Object.values(store.getState().windows).find((w) => w.pid === pid);
    },
  };

  return manager;
}
