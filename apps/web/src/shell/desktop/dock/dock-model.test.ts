import type { AppManifest, Process, WindowModel, WindowsState } from '@portfolio/kernel';
import { describe, expect, it } from 'vitest';
import { dockClickAction, dockEntries, dockReservedHeight } from './dock-model.ts';

const manifest = (id: string, pinnedByDefault: boolean): AppManifest => ({
  id,
  nameKey: id,
  icon: id,
  category: 'system',
  mimeTypes: [],
  singleInstance: false,
  pinnedByDefault,
  defaultWindow: { width: 1, height: 1, minWidth: 1, minHeight: 1 },
  load: () => Promise.resolve({}),
});

const manifests = [manifest('files', true), manifest('settings', true), manifest('editor', false)];
const process = (pid: number, appId: string, startedAt = pid): Process => ({
  pid,
  appId,
  args: {},
  startedAt,
});
const window = (id: string, pid: number, state: WindowModel['state'] = 'normal'): WindowModel => {
  const bounds = { x: 0, y: 0, width: 1, height: 1 };
  return {
    id,
    pid,
    appId: '',
    title: '',
    icon: '',
    bounds,
    restoreBounds: bounds,
    state,
    stateBeforeMinimize: 'normal',
    minSize: { width: 1, height: 1 },
  };
};
const windowsState = (windows: WindowModel[], focusedId: string | null): WindowsState => ({
  windows: Object.fromEntries(windows.map((w) => [w.id, w])),
  order: windows.map((w) => w.id),
  focusedId,
  workArea: { x: 0, y: 0, width: 1, height: 1 },
});

describe('dockEntries', () => {
  it('lists pinned apps then running unpinned apps', () => {
    const entries = dockEntries({
      manifests,
      pinned: null,
      processes: [process(1, 'editor'), process(2, 'files')],
      windows: windowsState([window('w1', 1), window('w2', 2)], 'w1'),
    });
    expect(entries).toEqual([
      { appId: 'files', pinned: true, running: true, windowIds: ['w2'], focused: false },
      { appId: 'settings', pinned: true, running: false, windowIds: [], focused: false },
      { appId: 'editor', pinned: false, running: true, windowIds: ['w1'], focused: true },
    ]);
  });

  it('honours a custom pinned list and ignores unknown ids', () => {
    const entries = dockEntries({
      manifests,
      pinned: ['editor', 'ghost'],
      processes: [],
      windows: windowsState([], null),
    });
    expect(entries.map((e) => e.appId)).toEqual(['editor']);
  });
});

describe('dockClickAction', () => {
  const entry = (windowIds: string[], focused: boolean) => ({
    appId: 'files',
    pinned: true,
    running: windowIds.length > 0,
    windowIds,
    focused,
  });

  it('launches, focuses or minimizes', () => {
    const state = windowsState([window('a', 1), window('b', 2, 'minimized')], 'a');
    expect(dockClickAction(entry([], false), state)).toEqual({ type: 'launch' });
    expect(dockClickAction(entry(['a'], true), state)).toEqual({ type: 'minimize', windowId: 'a' });
    expect(dockClickAction(entry(['b'], false), state)).toEqual({ type: 'focus', windowId: 'b' });
  });
});

it('reserves space for the dock by size', () => {
  expect(dockReservedHeight('medium')).toBeGreaterThan(dockReservedHeight('small'));
});
