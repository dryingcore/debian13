import { openDB, type DBSchema, type IDBPDatabase } from 'idb';

export const DEFAULT_DB_NAME = 'debian-os';

export interface FileRecord {
  path: string;
  parent: string;
  kind: 'file' | 'directory' | 'whiteout';
  data?: Uint8Array;
  mtime: number;
}

export interface OsDb extends DBSchema {
  files: { key: string; value: FileRecord; indexes: { parent: string } };
  settings: { key: string; value: unknown };
}

/** Thrown when the browser has no usable IndexedDB (some private modes, blocked storage). */
export class StorageUnavailableError extends Error {
  constructor(cause?: unknown) {
    super('IndexedDB is not available', { cause });
    this.name = 'StorageUnavailableError';
  }
}

export async function openOsDb(name: string): Promise<IDBPDatabase<OsDb>> {
  if (typeof indexedDB === 'undefined') throw new StorageUnavailableError();
  try {
    return await openDB<OsDb>(name, 1, {
      upgrade(db) {
        db.createObjectStore('files', { keyPath: 'path' }).createIndex('parent', 'parent');
        db.createObjectStore('settings');
      },
    });
  } catch (error) {
    throw new StorageUnavailableError(error);
  }
}

export const isQuotaError = (error: unknown) =>
  error instanceof DOMException && error.name === 'QuotaExceededError';
