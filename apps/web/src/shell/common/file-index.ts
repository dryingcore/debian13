import type { Kernel } from '@portfolio/kernel';

/**
 * Paths under the home folder (hidden entries skipped), scanned lazily and cached
 * until the filesystem changes.
 */
export function createFileIndex(kernel: Kernel): {
  paths: () => Promise<string[]>;
  dispose: () => void;
} {
  let cache: Promise<string[]> | null = null;
  const off = kernel.bus.on('fs:changed', () => {
    cache = null;
  });

  const scan = async (dir: string, out: string[]) => {
    for (const entry of await kernel.fs.readdir(dir)) {
      if (entry.name.startsWith('.')) continue;
      out.push(entry.path);
      if (entry.kind === 'directory') await scan(entry.path, out);
    }
    return out;
  };

  return {
    paths: () => (cache ??= scan(kernel.home, [])),
    dispose: off,
  };
}
