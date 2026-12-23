import type { SessionState } from '../session/types.ts';
import type { FsChange } from '../vfs/types.ts';

export type KernelEvents = {
  'fs:changed': FsChange;
  'process:started': { pid: number; appId: string };
  'process:exited': { pid: number; appId: string };
  'window:opened': { windowId: string };
  'window:closed': { windowId: string };
  'window:focused': { windowId: string | null };
  'settings:changed': { group: string; key: string; value: unknown };
  'notification:posted': { id: string };
  'session:changed': { state: SessionState };
};
