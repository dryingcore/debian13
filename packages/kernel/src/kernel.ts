import { createEventBus, type EventBus } from './events/bus.ts';
import type { KernelEvents } from './events/kernel-events.ts';
import {
  createNotificationCenter,
  type NotificationCenter,
} from './notifications/notification-center.ts';
import {
  createProcessManager,
  type LaunchArgs,
  type ProcessManager,
} from './processes/process-manager.ts';
import { createAppRegistry } from './registry/registry.ts';
import type { AppManifest, AppRegistry } from './registry/types.ts';
import { createSession, initialSessionState, type Session } from './session/session.ts';
import { defaultSettings, type Locale } from './settings/schema.ts';
import {
  createSettingsStore,
  type SettingsPort,
  type SettingsStore,
} from './settings/settings-store.ts';
import { VfsError } from './vfs/errors.ts';
import { createOverlayFs, type FileSystem } from './vfs/overlay-fs.ts';
import { createTrash, type Trash } from './vfs/trash.ts';
import type { ReadonlyLayer, WritableStore } from './vfs/types.ts';
import { createWindowManager, type WindowManager } from './windows/window-manager.ts';
import type { Rect } from './windows/types.ts';

export interface UserIdentity {
  username: string;
  displayName: string;
  hostname: string;
  avatarUrl: string;
}

export interface KernelDeps {
  manifests: readonly AppManifest[];
  baseLayer: ReadonlyLayer;
  writableStore: WritableStore;
  settingsPort: SettingsPort;
  user: UserIdentity;
  locale: Locale;
  workArea: Rect;
  launch: { bootSkip: boolean };
  now?: () => number;
}

export interface LaunchResult {
  pid: number;
  windowId: string;
  reused: boolean;
}

export interface Kernel {
  bus: EventBus<KernelEvents>;
  registry: AppRegistry;
  processes: ProcessManager;
  windows: WindowManager;
  fs: FileSystem;
  trash: Trash;
  settings: SettingsStore;
  notifications: NotificationCenter;
  session: Session;
  user: UserIdentity;
  home: string;
  launch: (appId: string, args?: LaunchArgs) => Promise<LaunchResult>;
  openPath: (path: string) => Promise<LaunchResult>;
  appsForPath: (path: string) => Promise<readonly AppManifest[]>;
  closeWindow: (windowId: string) => void;
  killAll: () => void;
}

/** Composition root of the OS domain. One window per process. */
export async function createKernel(deps: KernelDeps): Promise<Kernel> {
  const now = deps.now ?? Date.now;
  const bus = createEventBus<KernelEvents>();
  const registry = createAppRegistry(deps.manifests);
  const settings = createSettingsStore({
    port: deps.settingsPort,
    bus,
    defaults: defaultSettings(deps.locale),
  });
  await settings.load();

  const fs = createOverlayFs({ base: deps.baseLayer, store: deps.writableStore, bus, now });
  const home = `/home/${deps.user.username}`;
  const trash = createTrash({ fs, home, now });
  const processes = createProcessManager({ registry, bus, now });
  const windows = createWindowManager({ bus, workArea: deps.workArea });
  const notifications = createNotificationCenter({ bus, now });

  const closeWindow = (windowId: string) => {
    const window = windows.store.getState().windows[windowId];
    if (!window) return;
    windows.close(windowId);
    processes.kill(window.pid);
  };

  const killAll = () => {
    for (const id of [...windows.store.getState().order]) closeWindow(id);
    for (const process of processes.list()) processes.kill(process.pid);
  };

  const session = createSession({
    bus,
    initial: initialSessionState({
      bootSkip: deps.launch.bootSkip,
      bootAnimation: settings.get('system', 'bootAnimation'),
      hasBooted: settings.get('system', 'hasBooted'),
    }),
    onLogin: () => settings.set('system', 'hasBooted', true),
    onTerminate: killAll,
  });

  const launch = (appId: string, args: LaunchArgs = {}): Promise<LaunchResult> => {
    const manifest = registry.get(appId);
    if (!manifest) return Promise.reject(new Error(`Unknown app: ${appId}`));
    const running = manifest.singleInstance ? processes.findByApp(appId) : undefined;
    const existing = running && windows.byPid(running.pid);
    if (running && existing) {
      // A bare launch only focuses; a launch with a target asks the running app to show it.
      if (args.path !== undefined) processes.setArgs(running.pid, args);
      windows.focus(existing.id);
      return Promise.resolve({ pid: running.pid, windowId: existing.id, reused: true });
    }
    const process = processes.spawn(appId, args);
    const { width, height, minWidth, minHeight } = manifest.defaultWindow;
    const window = windows.open({
      pid: process.pid,
      appId,
      title: manifest.nameKey,
      icon: manifest.icon,
      size: { width, height },
      minSize: { width: minWidth, height: minHeight },
    });
    return Promise.resolve({ pid: process.pid, windowId: window.id, reused: false });
  };

  const appsForPath = async (path: string) => registry.appsForMime((await fs.stat(path)).mime);

  return {
    bus,
    registry,
    processes,
    windows,
    fs,
    trash,
    settings,
    notifications,
    session,
    user: deps.user,
    home,
    launch,
    async openPath(path) {
      const stat = await fs.stat(path);
      const app = registry.defaultAppForMime(stat.mime);
      if (!app) throw new VfsError('EINVAL', stat.path);
      return launch(app.id, { path: stat.path });
    },
    appsForPath,
    closeWindow,
    killAll,
  };
}
