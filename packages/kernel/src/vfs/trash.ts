import type { FileSystem } from './overlay-fs.ts';
import { uniqueName } from './naming.ts';
import { basename, dirname, join } from './paths.ts';
import type { NodeKind } from './types.ts';

export interface TrashItem {
  name: string;
  originalPath: string;
  deletedAt: number;
  kind: NodeKind;
}

export interface Trash {
  trash(path: string): Promise<TrashItem>;
  list(): Promise<TrashItem[]>;
  /** Returns the path the item was restored to. */
  restore(name: string): Promise<string>;
  remove(name: string): Promise<void>;
  empty(): Promise<void>;
  readonly filesDir: string;
}

export interface TrashDeps {
  fs: FileSystem;
  home: string;
  now?: () => number;
}

const pad = (n: number) => String(n).padStart(2, '0');

function formatDeletionDate(ms: number): string {
  const d = new Date(ms);
  return `${String(d.getFullYear())}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function parseDeletionDate(value: string): number {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})$/.exec(value);
  if (!match) return 0;
  const [, y, mo, d, h, mi, s] = match.map(Number) as [number, ...number[]];
  return new Date(y ?? 0, (mo ?? 1) - 1, d, h, mi, s).getTime();
}

const encodePath = (path: string) => path.split('/').map(encodeURIComponent).join('/');

/** Trash following the freedesktop.org Trash specification layout. */
export function createTrash(deps: TrashDeps): Trash {
  const { fs } = deps;
  const now = deps.now ?? Date.now;
  const root = join(deps.home, '.local/share/Trash');
  const filesDir = join(root, 'files');
  const infoDir = join(root, 'info');
  const infoPath = (name: string) => join(infoDir, `${name}.trashinfo`);

  const ensureDirs = async () => {
    await fs.mkdir(filesDir, { recursive: true });
    await fs.mkdir(infoDir, { recursive: true });
  };

  async function readItem(name: string): Promise<TrashItem | undefined> {
    const filePath = join(filesDir, name);
    if (!(await fs.exists(filePath)) || !(await fs.exists(infoPath(name)))) return undefined;
    const fields = new Map(
      (await fs.readText(infoPath(name)))
        .split('\n')
        .map((line) => line.split('=') as [string, ...string[]])
        .map(([key, ...rest]) => [key, rest.join('=')]),
    );
    return {
      name,
      originalPath: decodeURIComponent(fields.get('Path') ?? ''),
      deletedAt: parseDeletionDate(fields.get('DeletionDate') ?? ''),
      kind: (await fs.stat(filePath)).kind,
    };
  }

  async function requireItem(name: string): Promise<TrashItem> {
    const item = await readItem(name);
    if (!item) throw new Error(`Not in trash: ${name}`);
    return item;
  }

  return {
    filesDir,

    async trash(path) {
      await ensureDirs();
      const kind = (await fs.stat(path)).kind;
      const name = await uniqueName(fs, filesDir, basename(path));
      const deletedAt = now();
      await fs.rename(path, join(filesDir, name));
      try {
        await fs.writeFile(
          infoPath(name),
          `[Trash Info]\nPath=${encodePath(path)}\nDeletionDate=${formatDeletionDate(deletedAt)}\n`,
        );
      } catch (error) {
        // Without its .trashinfo the item could never be restored: put it back.
        await fs.rename(join(filesDir, name), path);
        throw error;
      }
      return { name, originalPath: path, deletedAt, kind };
    },

    async list() {
      await ensureDirs();
      const items: TrashItem[] = [];
      for (const entry of await fs.readdir(filesDir)) {
        const item = await readItem(entry.name);
        if (item) items.push(item);
      }
      return items;
    },

    async restore(name) {
      const item = await requireItem(name);
      const parent = dirname(item.originalPath);
      await fs.mkdir(parent, { recursive: true });
      const target = join(parent, await uniqueName(fs, parent, basename(item.originalPath)));
      await fs.rename(join(filesDir, name), target);
      await fs.rm(infoPath(name));
      return target;
    },

    async remove(name) {
      await fs.rm(join(filesDir, name), { recursive: true });
      if (await fs.exists(infoPath(name))) await fs.rm(infoPath(name));
    },

    async empty() {
      await ensureDirs();
      for (const entry of await fs.readdir(filesDir)) await fs.rm(entry.path, { recursive: true });
      for (const entry of await fs.readdir(infoDir)) await fs.rm(entry.path);
    },
  };
}
