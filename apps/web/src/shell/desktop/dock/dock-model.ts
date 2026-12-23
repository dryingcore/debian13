import type { AppManifest, Process, WindowsState } from '@portfolio/kernel';

export interface DockEntry {
  appId: string;
  pinned: boolean;
  running: boolean;
  /** Back to front. */
  windowIds: string[];
  focused: boolean;
}

export type DockSize = 'small' | 'medium' | 'large';

export const DOCK_ICON_SIZE: Readonly<Record<DockSize, number>> = {
  small: 40,
  medium: 52,
  large: 64,
};

/** Vertical space the dock takes from the work area (icon + padding + bottom margin). */
export function dockReservedHeight(size: DockSize): number {
  return DOCK_ICON_SIZE[size] + 28;
}

export function dockEntries(input: {
  manifests: readonly AppManifest[];
  pinned: readonly string[] | null;
  processes: readonly Process[];
  windows: WindowsState;
}): DockEntry[] {
  const { manifests, processes, windows } = input;
  const known = new Set(manifests.map((m) => m.id));
  const pinned = (
    input.pinned ?? manifests.filter((m) => m.pinnedByDefault).map((m) => m.id)
  ).filter((id) => known.has(id));
  const running = [...processes]
    .sort((a, b) => a.startedAt - b.startedAt || a.pid - b.pid)
    .map((p) => p.appId)
    .filter((id, index, all) => all.indexOf(id) === index && !pinned.includes(id));

  return [...pinned, ...running].map((appId) => {
    const pids = new Set(processes.filter((p) => p.appId === appId).map((p) => p.pid));
    const windowIds = windows.order.filter((id) => {
      const window = windows.windows[id];
      return window !== undefined && pids.has(window.pid);
    });
    const focusedWindow = windows.focusedId ? windows.windows[windows.focusedId] : undefined;
    return {
      appId,
      pinned: pinned.includes(appId),
      running: windowIds.length > 0,
      windowIds,
      focused:
        focusedWindow !== undefined &&
        windowIds.includes(focusedWindow.id) &&
        focusedWindow.state !== 'minimized',
    };
  });
}

export type DockAction =
  { type: 'launch' } | { type: 'focus'; windowId: string } | { type: 'minimize'; windowId: string };

/** GNOME dash behaviour: launch when closed, minimize when focused, otherwise raise. */
export function dockClickAction(entry: DockEntry, windows: WindowsState): DockAction {
  const top = entry.windowIds.at(-1);
  if (!top) return { type: 'launch' };
  if (entry.focused && windows.focusedId) return { type: 'minimize', windowId: windows.focusedId };
  return { type: 'focus', windowId: top };
}
