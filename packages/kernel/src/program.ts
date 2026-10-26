import type { Kernel, UserIdentity } from './kernel.ts';
import type { NotificationInput } from './notifications/notification-center.ts';
import type { LaunchArgs } from './processes/process-manager.ts';
import type { SettingsStore } from './settings/settings-store.ts';
import type { FileSystem } from './vfs/overlay-fs.ts';
import type { Trash } from './vfs/trash.ts';

/** What a running program may use from the OS (UI-agnostic part of its context). */
export interface ProgramContextBase {
  pid: number;
  windowId: string;
  args: LaunchArgs;
  fs: FileSystem;
  trash: Trash;
  home: string;
  user: UserIdentity;
  launch: Kernel['launch'];
  openPath: Kernel['openPath'];
  appsForPath: Kernel['appsForPath'];
  notify: (notification: NotificationInput) => string;
  settings: SettingsStore;
  window: { setTitle(title: string): void; close(): void };
}
