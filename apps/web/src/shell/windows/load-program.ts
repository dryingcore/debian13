import type { ProgramManifest, ProgramModule } from '../../programs/sdk/index.ts';

const modules = new WeakMap<ProgramManifest, Promise<ProgramModule>>();

/**
 * Loads each program's code once (dynamic import), shared by all its windows. A failed load is
 * forgotten so "Restart" or a new window can try again (e.g. after a flaky network).
 */
export function loadProgram(manifest: ProgramManifest): Promise<ProgramModule> {
  let pending = modules.get(manifest);
  if (!pending) {
    pending = manifest.load();
    modules.set(manifest, pending);
    pending.catch(() => {
      modules.delete(manifest);
    });
  }
  return pending;
}
