import { createEventBus } from '../events/bus.ts';
import type { KernelEvents } from '../events/kernel-events.ts';
import { createBaseLayer } from './base-layer.ts';
import { createMemoryStore } from './memory-store.ts';
import { createOverlayFs, type FileSystem } from './overlay-fs.ts';
import type { BaseDiskManifest } from './types.ts';

/** Test helper: an overlay filesystem whose base disk contains the given directories. */
export function createTestFs(dirs: readonly string[], now: () => number = () => 0): FileSystem {
  const entries: BaseDiskManifest['entries'] = Object.fromEntries(
    ['/', ...dirs].map((path) => [path, { kind: 'directory', mtime: 0 }]),
  );
  return createOverlayFs({
    base: createBaseLayer({ version: 'test', entries }, () =>
      Promise.reject(new Error('no fetch')),
    ),
    store: createMemoryStore(),
    bus: createEventBus<KernelEvents>(),
    now,
  });
}
