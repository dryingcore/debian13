import type { WritableEntry, WritableStore } from './types.ts';

const parentOf = (path: string) => {
  const index = path.lastIndexOf('/');
  return index <= 0 ? '/' : path.slice(0, index);
};

export function createMemoryStore(): WritableStore {
  const entries = new Map<string, WritableEntry>();
  return {
    get: (path) => Promise.resolve(entries.get(path)),
    put: (path, entry) => {
      entries.set(path, entry);
      return Promise.resolve();
    },
    delete: (path) => {
      entries.delete(path);
      return Promise.resolve();
    },
    listChildren: (dirPath) =>
      Promise.resolve(
        [...entries.keys()]
          .filter((key) => key !== '/' && parentOf(key) === dirPath)
          .map((key) => key.slice(key.lastIndexOf('/') + 1)),
      ),
    clear: () => {
      entries.clear();
      return Promise.resolve();
    },
  };
}
