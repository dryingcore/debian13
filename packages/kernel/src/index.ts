export type { EventBus, EventBusOptions, EventMap } from './events/bus.ts';
export { createEventBus } from './events/bus.ts';
export type { KernelEvents } from './events/kernel-events.ts';
export type { AppCategory, AppManifest, AppRegistry } from './registry/types.ts';
export { createAppRegistry } from './registry/registry.ts';
export { DEFAULT_MIME, DIRECTORY_MIME, mimeTypeOf } from './registry/mime.ts';
export type { SessionState } from './session/types.ts';
export type {
  BaseDiskEntry,
  BaseDiskManifest,
  FsChange,
  NodeKind,
  ReadonlyLayer,
  Stat,
  WritableEntry,
  WritableStore,
} from './vfs/types.ts';
export type { VfsErrorCode } from './vfs/errors.ts';
export { VfsError, isVfsError } from './vfs/errors.ts';
export {
  basename,
  dirname,
  extname,
  isSameOrDescendant,
  join,
  normalize,
  resolvePath,
} from './vfs/paths.ts';
export { createMemoryStore } from './vfs/memory-store.ts';
export { createBaseLayer } from './vfs/base-layer.ts';
export type {
  OpenWindowInput,
  Rect,
  Size,
  WindowModel,
  WindowState,
  WindowsState,
} from './windows/types.ts';
export {
  CASCADE_STEP,
  MIN_VISIBLE,
  SNAP_THRESHOLD,
  cascadePosition,
  clampToWorkArea,
  fitSize,
  snapZone,
  tiledRect,
} from './windows/geometry.ts';
export type { WindowManager, WindowManagerDeps } from './windows/window-manager.ts';
export { createWindowManager } from './windows/window-manager.ts';
export type { FileSystem, OverlayFsDeps } from './vfs/overlay-fs.ts';
export { createOverlayFs } from './vfs/overlay-fs.ts';
export { uniqueName } from './vfs/naming.ts';
export type { Trash, TrashDeps, TrashItem } from './vfs/trash.ts';
export { createTrash } from './vfs/trash.ts';
export type { DesktopEntry } from './vfs/desktop-entry.ts';
export { desktopEntryName, parseDesktopEntry } from './vfs/desktop-entry.ts';
export type { AccentId, Locale, SettingKey, Settings, SettingsGroup } from './settings/schema.ts';
export { ACCENT_IDS, SETTINGS_SCHEMA, defaultSettings } from './settings/schema.ts';
export { parseSettings } from './settings/parse.ts';
export type { SettingsPort, SettingsStore, SettingsStoreDeps } from './settings/settings-store.ts';
export {
  SettingsValidationError,
  createMemorySettingsPort,
  createSettingsStore,
} from './settings/settings-store.ts';
export type {
  LaunchArgs,
  Process,
  ProcessManager,
  ProcessesState,
} from './processes/process-manager.ts';
export { createProcessManager } from './processes/process-manager.ts';
export type { BootAnimation, Session, SessionDeps } from './session/session.ts';
export { createSession, initialSessionState } from './session/session.ts';
export type {
  Notification,
  NotificationCenter,
  NotificationInput,
} from './notifications/notification-center.ts';
export {
  MAX_NOTIFICATIONS,
  createNotificationCenter,
} from './notifications/notification-center.ts';
export type { Kernel, KernelDeps, LaunchResult, UserIdentity } from './kernel.ts';
export { createKernel } from './kernel.ts';
export type { ProgramContextBase } from './program.ts';
