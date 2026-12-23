import { VfsError, type WritableEntry, type WritableStore } from '@portfolio/kernel';
import { DEFAULT_DB_NAME, isQuotaError, openOsDb } from './idb.ts';

const parentOf = (path: string) => {
  const index = path.lastIndexOf('/');
  return index <= 0 ? '/' : path.slice(0, index);
};

/** WritableStore port backed by IndexedDB. Quota errors become `ENOSPC`. */
export async function createIdbWritableStore(dbName = DEFAULT_DB_NAME): Promise<WritableStore> {
  const db = await openOsDb(dbName);
  return {
    async get(path) {
      const record = await db.get('files', path);
      if (!record) return undefined;
      const entry: WritableEntry = { kind: record.kind, mtime: record.mtime };
      if (record.data) entry.data = record.data;
      return entry;
    },
    async put(path, entry) {
      try {
        await db.put('files', { path, parent: parentOf(path), ...entry });
      } catch (error) {
        if (isQuotaError(error)) throw new VfsError('ENOSPC', path);
        throw error;
      }
    },
    async delete(path) {
      await db.delete('files', path);
    },
    async listChildren(dirPath) {
      const keys = await db.getAllKeysFromIndex('files', 'parent', dirPath);
      return keys.filter((key) => key !== '/').map((key) => key.slice(key.lastIndexOf('/') + 1));
    },
    async clear() {
      await db.clear('files');
    },
  };
}
