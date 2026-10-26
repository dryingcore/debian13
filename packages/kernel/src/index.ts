export type { EventBus, EventBusOptions, EventMap } from './events/bus.ts';
export { createEventBus } from './events/bus.ts';
export type { KernelEvents } from './events/kernel-events.ts';
export type { AppCategory, AppManifest, AppRegistry } from './registry/types.ts';
export { createAppRegistry } from './registry/registry.ts';
export { DEFAULT_MIME, DIRECTORY_MIME, mimeTypeOf } from './registry/mime.ts';
export type { SessionState } from './session/types.ts';
export type { FsChange } from './vfs/types.ts';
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
