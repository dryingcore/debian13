import type { EventBus } from '../events/bus.ts';
import type { KernelEvents } from '../events/kernel-events.ts';
import { mimeTypeOf } from '../registry/mime.ts';
import { VfsError } from './errors.ts';
import { basename, dirname, isSameOrDescendant, join, normalize } from './paths.ts';
import type { FsChange, NodeKind, ReadonlyLayer, Stat, WritableStore } from './types.ts';

export interface FileSystem {
  stat(path: string): Promise<Stat>;
  exists(path: string): Promise<boolean>;
  readdir(path: string): Promise<Stat[]>;
  readFile(path: string): Promise<Uint8Array>;
  readText(path: string): Promise<string>;
  writeFile(
    path: string,
    data: Uint8Array | string,
    options?: { createOnly?: boolean },
  ): Promise<void>;
  mkdir(path: string, options?: { recursive?: boolean }): Promise<void>;
  rm(path: string, options?: { recursive?: boolean }): Promise<void>;
  rename(from: string, to: string): Promise<void>;
  copy(from: string, to: string): Promise<void>;
  /** Notifies changes of direct children of `dirPath`. Returns the unsubscribe function. */
  watch(dirPath: string, listener: (change: FsChange) => void): () => void;
  /** Drops the writable layer, restoring the base disk. */
  reset(): Promise<void>;
}

export interface OverlayFsDeps {
  base: ReadonlyLayer;
  store: WritableStore;
  bus: EventBus<KernelEvents>;
  now?: () => number;
}

interface Node {
  kind: NodeKind;
  size: number;
  mtime: number;
  origin: 'base' | 'user';
}

const encoder = new TextEncoder();
const decoder = new TextDecoder();
const byName = (a: string, b: string) => a.localeCompare(b, undefined, { numeric: true });

export function createOverlayFs(deps: OverlayFsDeps): FileSystem {
  const { base, store, bus } = deps;
  const now = deps.now ?? Date.now;
  const watchers = new Map<string, Set<(change: FsChange) => void>>();

  /**
   * Mutations run one at a time: each checks then writes across several awaits, so two
   * concurrent writers (e.g. two drops of the same file name) must not interleave.
   */
  let queue: Promise<unknown> = Promise.resolve();
  const exclusive = <T>(task: () => Promise<T>): Promise<T> => {
    const run = queue.then(task, task);
    queue = run.catch(() => undefined);
    return run;
  };

  const notify = (change: FsChange) => {
    bus.emit('fs:changed', change);
    const dirs = new Set([dirname(change.path)]);
    if (change.oldPath) dirs.add(dirname(change.oldPath));
    for (const dir of dirs) for (const listener of watchers.get(dir) ?? []) listener(change);
  };

  async function node(path: string): Promise<Node | undefined> {
    const own = await store.get(path);
    if (own) {
      if (own.kind === 'whiteout') return undefined;
      return { kind: own.kind, size: own.data?.length ?? 0, mtime: own.mtime, origin: 'user' };
    }
    const entry = base.stat(path);
    if (!entry) return undefined;
    return {
      kind: entry.kind,
      size: entry.kind === 'file' ? entry.size : 0,
      mtime: entry.mtime,
      origin: 'base',
    };
  }

  async function require(path: string): Promise<Node> {
    const found = await node(path);
    if (!found) throw new VfsError('ENOENT', path);
    return found;
  }

  async function requireParentDir(path: string): Promise<void> {
    const parent = dirname(path);
    const found = await node(parent);
    if (!found) throw new VfsError('ENOENT', path);
    if (found.kind !== 'directory') throw new VfsError('ENOTDIR', path);
  }

  async function childNames(path: string): Promise<string[]> {
    const names = new Set([...base.children(path), ...(await store.listChildren(path))]);
    const visible: string[] = [];
    for (const name of names) if (await node(join(path, name))) visible.push(name);
    return visible.sort(byName);
  }

  async function read(path: string): Promise<Uint8Array> {
    const found = await require(path);
    if (found.kind === 'directory') throw new VfsError('EISDIR', path);
    const own = await store.get(path);
    return own?.data ?? (await base.read(path));
  }

  /** Removes one entry from the overlay: whiteout if the base has it, delete otherwise. */
  async function drop(path: string): Promise<void> {
    if (base.stat(path)) await store.put(path, { kind: 'whiteout', mtime: now() });
    else await store.delete(path);
  }

  async function removeTree(path: string): Promise<void> {
    const found = await require(path);
    if (found.kind === 'directory') {
      for (const name of await childNames(path)) await removeTree(join(path, name));
    }
    await drop(path);
  }

  async function copyTree(from: string, to: string): Promise<void> {
    const found = await require(from);
    if (found.kind === 'directory') {
      await store.put(to, { kind: 'directory', mtime: now() });
      for (const name of await childNames(from)) await copyTree(join(from, name), join(to, name));
    } else {
      await store.put(to, { kind: 'file', data: await read(from), mtime: now() });
    }
  }

  /** copyTree that undoes its partial work when a read or write fails midway. */
  async function copyTreeOrUndo(from: string, to: string): Promise<void> {
    try {
      await copyTree(from, to);
    } catch (error) {
      if (await node(to).catch(() => undefined)) await removeTree(to).catch(() => undefined);
      throw error;
    }
  }

  async function checkDestination(from: string, to: string): Promise<void> {
    await require(from);
    if (from === '/' || (isSameOrDescendant(to, from) && to !== from)) {
      throw new VfsError('EINVAL', to);
    }
    if (await node(to)) throw new VfsError('EEXIST', to);
    await requireParentDir(to);
  }

  async function makeDirectory(p: string, recursive: boolean): Promise<void> {
    const existing = await node(p);
    if (existing) {
      if (recursive && existing.kind === 'directory') return;
      throw new VfsError('EEXIST', p);
    }
    const parent = await node(dirname(p));
    if (!parent && recursive) await makeDirectory(dirname(p), true);
    else await requireParentDir(p);
    await store.put(p, { kind: 'directory', mtime: now() });
    notify({ path: p, kind: 'create' });
  }

  const fs: FileSystem = {
    async stat(path) {
      const p = normalize(path);
      const found = await require(p);
      return {
        path: p,
        name: basename(p),
        kind: found.kind,
        size: found.size,
        mtime: found.mtime,
        mime: mimeTypeOf(p, found.kind),
        origin: found.origin,
      };
    },

    async exists(path) {
      return (await node(normalize(path))) !== undefined;
    },

    async readdir(path) {
      const p = normalize(path);
      const found = await require(p);
      if (found.kind !== 'directory') throw new VfsError('ENOTDIR', p);
      return Promise.all((await childNames(p)).map((name) => fs.stat(join(p, name))));
    },

    readFile: (path) => read(normalize(path)),

    async readText(path) {
      return decoder.decode(await read(normalize(path)));
    },

    writeFile: (path, data, options = {}) =>
      exclusive(async () => {
        const p = normalize(path);
        await requireParentDir(p);
        const existing = await node(p);
        if (existing?.kind === 'directory') throw new VfsError('EISDIR', p);
        if (existing && options.createOnly) throw new VfsError('EEXIST', p);
        const bytes = typeof data === 'string' ? encoder.encode(data) : data;
        await store.put(p, { kind: 'file', data: bytes, mtime: now() });
        notify({ path: p, kind: existing ? 'update' : 'create' });
      }),

    mkdir: (path, options = {}) =>
      exclusive(() => makeDirectory(normalize(path), options.recursive ?? false)),

    rm: (path, options = {}) =>
      exclusive(async () => {
        const p = normalize(path);
        if (p === '/') throw new VfsError('EINVAL', p);
        const found = await require(p);
        if (found.kind === 'directory' && !options.recursive && (await childNames(p)).length > 0) {
          throw new VfsError('ENOTEMPTY', p);
        }
        await removeTree(p);
        notify({ path: p, kind: 'delete' });
      }),

    rename: (from, to) =>
      exclusive(async () => {
        const source = normalize(from);
        const target = normalize(to);
        if (source === target) return;
        await checkDestination(source, target);
        await copyTreeOrUndo(source, target);
        await removeTree(source);
        notify({ path: target, kind: 'rename', oldPath: source });
      }),

    copy: (from, to) =>
      exclusive(async () => {
        const source = normalize(from);
        const target = normalize(to);
        await checkDestination(source, target);
        await copyTreeOrUndo(source, target);
        notify({ path: target, kind: 'create' });
      }),

    watch(dirPath, listener) {
      const p = normalize(dirPath);
      let set = watchers.get(p);
      if (!set) {
        set = new Set();
        watchers.set(p, set);
      }
      set.add(listener);
      return () => set.delete(listener);
    },

    reset: () =>
      exclusive(async () => {
        await store.clear();
        bus.emit('fs:changed', { path: '/', kind: 'update' });
        for (const [dir, set] of watchers)
          for (const listener of set) listener({ path: dir, kind: 'update' });
      }),
  };

  return fs;
}
