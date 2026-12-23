import { VfsError } from './errors.ts';
import type { BaseDiskManifest, ReadonlyLayer } from './types.ts';

const parentOf = (path: string) => {
  const index = path.lastIndexOf('/');
  return index <= 0 ? '/' : path.slice(0, index);
};

export function createBaseLayer(
  manifest: BaseDiskManifest,
  fetchBytes: (url: string) => Promise<Uint8Array>,
): ReadonlyLayer {
  const children = new Map<string, string[]>();
  for (const path of Object.keys(manifest.entries)) {
    if (path === '/') continue;
    const parent = parentOf(path);
    const list = children.get(parent) ?? [];
    list.push(path.slice(path.lastIndexOf('/') + 1));
    children.set(parent, list);
  }
  for (const list of children.values()) list.sort((a, b) => a.localeCompare(b));

  const cache = new Map<string, Promise<Uint8Array>>();
  const encoder = new TextEncoder();

  return {
    stat: (path) => manifest.entries[path],
    children: (path) => children.get(path) ?? [],
    read(path) {
      const entry = manifest.entries[path];
      if (!entry) return Promise.reject(new VfsError('ENOENT', path));
      if (entry.kind === 'directory') return Promise.reject(new VfsError('EISDIR', path));
      if (entry.source.type === 'inline') return Promise.resolve(encoder.encode(entry.source.text));
      const { url } = entry.source;
      let pending = cache.get(url);
      if (!pending) {
        pending = fetchBytes(url);
        cache.set(url, pending);
        pending.catch(() => cache.delete(url));
      }
      return pending;
    },
  };
}
