import { createStore, type StoreApi } from 'zustand/vanilla';
import type { EventBus } from '../events/bus.ts';
import type { KernelEvents } from '../events/kernel-events.ts';
import type { AppRegistry } from '../registry/types.ts';

export interface LaunchArgs {
  path?: string;
}

export interface Process {
  pid: number;
  appId: string;
  args: LaunchArgs;
  startedAt: number;
}

export interface ProcessesState {
  processes: Readonly<Record<number, Process>>;
}

export interface ProcessManager {
  store: StoreApi<ProcessesState>;
  spawn(appId: string, args?: LaunchArgs): Process;
  kill(pid: number): void;
  /** Gives a running process new launch args (a single-instance app asked to open something else). */
  setArgs(pid: number, args: LaunchArgs): void;
  findByApp(appId: string): Process | undefined;
  list(): Process[];
}

export interface ProcessManagerDeps {
  registry: AppRegistry;
  bus: EventBus<KernelEvents>;
  now?: () => number;
}

const FIRST_PID = 1000;

export function createProcessManager(deps: ProcessManagerDeps): ProcessManager {
  const now = deps.now ?? Date.now;
  let nextPid = FIRST_PID;
  const store = createStore<ProcessesState>(() => ({ processes: {} }));
  const list = () => Object.values(store.getState().processes).sort((a, b) => a.pid - b.pid);

  return {
    store,
    list,
    spawn(appId, args = {}) {
      if (!deps.registry.get(appId)) throw new Error(`Unknown app: ${appId}`);
      const process: Process = { pid: nextPid++, appId, args, startedAt: now() };
      store.setState((s) => ({ processes: { ...s.processes, [process.pid]: process } }));
      deps.bus.emit('process:started', { pid: process.pid, appId });
      return process;
    },
    kill(pid) {
      const process = store.getState().processes[pid];
      if (!process) return;
      store.setState((s) => ({
        processes: Object.fromEntries(
          Object.entries(s.processes).filter(([key]) => Number(key) !== pid),
        ),
      }));
      deps.bus.emit('process:exited', { pid, appId: process.appId });
    },
    setArgs(pid, args) {
      const process = store.getState().processes[pid];
      if (!process) return;
      store.setState((s) => ({ processes: { ...s.processes, [pid]: { ...process, args } } }));
    },
    findByApp: (appId) => list().find((p) => p.appId === appId),
  };
}
