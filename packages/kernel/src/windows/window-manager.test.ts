import { beforeEach, describe, expect, it } from 'vitest';
import { createEventBus } from '../events/bus.ts';
import type { KernelEvents } from '../events/kernel-events.ts';
import { createWindowManager, type WindowManager } from './window-manager.ts';
import type { OpenWindowInput } from './types.ts';

const area = { x: 0, y: 32, width: 1280, height: 688 };
const input: OpenWindowInput = {
  pid: 1,
  appId: 'files',
  title: 'Files',
  icon: 'folder',
  size: { width: 400, height: 300 },
  minSize: { width: 200, height: 150 },
};

describe('createWindowManager', () => {
  let wm: WindowManager;
  let events: Array<[string, unknown]>;

  beforeEach(() => {
    const bus = createEventBus<KernelEvents>();
    events = [];
    bus.on('window:closed', (p) => events.push(['closed', p]));
    wm = createWindowManager({ bus, workArea: area });
  });

  const state = () => wm.store.getState();

  it('cascades and focuses newly opened windows', () => {
    const a = wm.open(input);
    const b = wm.open(input);
    expect(b.bounds.x - a.bounds.x).toBe(32);
    expect(state().focusedId).toBe(b.id);
    expect(state().order).toEqual([a.id, b.id]);
  });

  it('moves focus to the next visible window on minimize', () => {
    const a = wm.open(input);
    const b = wm.open(input);
    wm.minimize(b.id);
    expect(state().focusedId).toBe(a.id);
    wm.minimize(a.id);
    expect(state().focusedId).toBeNull();
  });

  it('restores a minimized window to its previous state', () => {
    const a = wm.open(input);
    wm.maximize(a.id);
    expect(state().windows[a.id]?.bounds).toEqual(area);
    wm.minimize(a.id);
    wm.restore(a.id);
    expect(state().windows[a.id]?.state).toBe('maximized');
    wm.restore(a.id);
    expect(state().windows[a.id]?.state).toBe('normal');
    expect(state().windows[a.id]?.bounds).toEqual(a.bounds);
  });

  it('respects the minimum size on resize', () => {
    const a = wm.open(input);
    wm.resize(a.id, { x: 10, y: 40, width: 10, height: 10 });
    expect(state().windows[a.id]?.bounds).toMatchObject({ width: 200, height: 150 });
  });

  it('tiles and toggles maximize', () => {
    const a = wm.open(input);
    wm.tile(a.id, 'left');
    expect(state().windows[a.id]).toMatchObject({
      state: 'tiledLeft',
      bounds: { x: 0, width: 640 },
    });
    wm.toggleMaximize(a.id);
    expect(state().windows[a.id]?.state).toBe('maximized');
    wm.toggleMaximize(a.id);
    expect(state().windows[a.id]?.state).toBe('normal');
  });

  it('keeps windows reachable when the work area shrinks', () => {
    const a = wm.open(input);
    wm.move(a.id, 1000, 400);
    const b = wm.open(input);
    wm.maximize(b.id);
    const small = { x: 0, y: 32, width: 400, height: 500 };
    wm.setWorkArea(small);
    const moved = state().windows[a.id]!.bounds;
    expect(moved.x).toBeLessThanOrEqual(400 - 48);
    expect(moved.width).toBeLessThanOrEqual(400);
    expect(moved.y + 48).toBeLessThanOrEqual(32 + 500);
    expect(state().windows[b.id]?.bounds).toEqual(small);
  });

  it('closes windows, emits and refocuses', () => {
    const a = wm.open(input);
    const b = wm.open({ ...input, pid: 2 });
    expect(wm.byPid(2)?.id).toBe(b.id);
    wm.close(b.id);
    expect(state().windows[b.id]).toBeUndefined();
    expect(state().focusedId).toBe(a.id);
    expect(events).toEqual([['closed', { windowId: b.id }]]);
  });

  it('updates titles', () => {
    const a = wm.open(input);
    wm.setTitle(a.id, 'Documents');
    expect(state().windows[a.id]?.title).toBe('Documents');
  });
});
