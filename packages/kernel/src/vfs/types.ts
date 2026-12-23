export type NodeKind = 'file' | 'directory';

export interface Stat {
  path: string;
  name: string;
  kind: NodeKind;
  size: number;
  mtime: number;
  mime: string;
  /** `user` when the entry lives in the writable layer. */
  origin: 'base' | 'user';
}

export interface FsChange {
  path: string;
  kind: 'create' | 'update' | 'delete' | 'rename';
  oldPath?: string;
}

export interface WritableEntry {
  kind: 'file' | 'directory' | 'whiteout';
  data?: Uint8Array;
  mtime: number;
}

/** Port: persistent key/value storage for the writable layer (keys are normalized paths). */
export interface WritableStore {
  get(path: string): Promise<WritableEntry | undefined>;
  put(path: string, entry: WritableEntry): Promise<void>;
  delete(path: string): Promise<void>;
  /** Names of the direct children of `dirPath`. */
  listChildren(dirPath: string): Promise<string[]>;
  clear(): Promise<void>;
}

export type BaseDiskEntry =
  | { kind: 'directory'; mtime: number }
  | {
      kind: 'file';
      mtime: number;
      size: number;
      source: { type: 'inline'; text: string } | { type: 'url'; url: string };
    };

export interface BaseDiskManifest {
  version: string;
  entries: Readonly<Record<string, BaseDiskEntry>>;
}

export interface ReadonlyLayer {
  stat(path: string): BaseDiskEntry | undefined;
  children(path: string): readonly string[];
  read(path: string): Promise<Uint8Array>;
}
