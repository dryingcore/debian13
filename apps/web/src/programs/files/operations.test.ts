import {
  createBaseLayer,
  createEventBus,
  createMemoryStore,
  createOverlayFs,
  VfsError,
  type FileSystem,
  type KernelEvents,
  type WritableStore,
} from '@portfolio/kernel';
import { beforeEach, describe, expect, it } from 'vitest';
import { createTrash } from '@portfolio/kernel';
import { dropItems, importDroppedFiles, isValidName, pastePaths } from './operations.ts';

const dir = { kind: 'directory', mtime: 0 } as const;

function makeFs(store: WritableStore = createMemoryStore()): FileSystem {
  return createOverlayFs({
    base: createBaseLayer({ version: 't', entries: { '/': dir, '/a': dir, '/a/b': dir } }, () =>
      Promise.reject(new Error('no fetch')),
    ),
    store,
    bus: createEventBus<KernelEvents>(),
  });
}

describe('pastePaths', () => {
  let fs: FileSystem;
  beforeEach(async () => {
    fs = makeFs();
    await fs.writeFile('/a/x.txt', 'x');
  });

  it('copies next to an existing name with a unique suffix', async () => {
    expect(await pastePaths(fs, { mode: 'copy', paths: ['/a/x.txt'] }, '/a')).toEqual({
      done: ['/a/x (2).txt'],
      failed: [],
    });
    expect(await fs.readText('/a/x (2).txt')).toBe('x');
  });

  it('refuses to move a folder into itself without throwing', async () => {
    expect(await pastePaths(fs, { mode: 'cut', paths: ['/a'] }, '/a/b')).toEqual({
      done: [],
      failed: [{ path: '/a', code: 'EINVAL', reason: 'into-itself' }],
    });
  });

  it('moves files and treats a cut into the same folder as a no-op', async () => {
    expect(await pastePaths(fs, { mode: 'cut', paths: ['/a/x.txt'] }, '/a/b')).toEqual({
      done: ['/a/b/x.txt'],
      failed: [],
    });
    expect(await fs.exists('/a/x.txt')).toBe(false);
    expect(await pastePaths(fs, { mode: 'cut', paths: ['/a/b/x.txt'] }, '/a/b')).toEqual({
      done: ['/a/b/x.txt'],
      failed: [],
    });
  });
});

describe('importDroppedFiles', () => {
  it('stores dropped files with NFC names and unique suffixes', async () => {
    const fs = makeFs();
    const nfd = 'Área.txt';
    expect(
      await importDroppedFiles(fs, [new File(['1'], nfd), new File(['2'], nfd)], '/a'),
    ).toEqual({
      done: ['/a/Área.txt', '/a/Área (2).txt'],
      failed: [],
    });
    expect(await fs.readText('/a/Área (2).txt')).toBe('2');
  });

  it('never deletes a file imported by a concurrent drop of the same name', async () => {
    const fs = makeFs();
    const [a, b] = await Promise.all([
      importDroppedFiles(fs, [new File(['A'], 'x.txt')], '/a'),
      importDroppedFiles(fs, [new File(['B'], 'x.txt')], '/a'),
    ]);
    expect([...a.done, ...b.done].sort()).toEqual(['/a/x (2).txt', '/a/x.txt']);
    expect([...a.failed, ...b.failed]).toEqual([]);
    expect((await fs.readdir('/a')).map((e) => e.name).sort()).toEqual(['b', 'x (2).txt', 'x.txt']);
  });

  it('reports ENOSPC and leaves no partial file', async () => {
    const store = createMemoryStore();
    const full: WritableStore = {
      ...store,
      put: (path, entry) =>
        entry.kind === 'file'
          ? Promise.reject(new VfsError('ENOSPC', path))
          : store.put(path, entry),
    };
    const fs = makeFs(full);
    expect(await importDroppedFiles(fs, [new File(['big'], 'grande.bin')], '/a')).toEqual({
      done: [],
      failed: [{ name: 'grande.bin', code: 'ENOSPC' }],
    });
    expect(await fs.exists('/a/grande.bin')).toBe(false);
  });
});

it('validates file names', () => {
  expect(isValidName('Relatório final')).toBe(true);
  expect(isValidName('')).toBe(false);
  expect(isValidName('   ')).toBe(false);
  expect(isValidName('a/b')).toBe(false);
  expect(isValidName('..')).toBe(false);
});

describe('dropItems', () => {
  it('sends items dropped on the Trash through the trash (restorable)', async () => {
    const fs = makeFs();
    await fs.writeFile('/a/x.txt', 'x');
    const trash = createTrash({ fs, home: '/a' });
    const result = await dropItems(
      fs,
      trash,
      { paths: ['/a/x.txt'], files: [] },
      trash.filesDir,
      false,
    );
    expect(result.failed).toEqual([]);
    expect((await trash.list()).map((i) => i.originalPath)).toEqual(['/a/x.txt']);
  });

  it('refuses computer files dropped on the Trash', async () => {
    const fs = makeFs();
    const trash = createTrash({ fs, home: '/a' });
    const result = await dropItems(
      fs,
      trash,
      { paths: null, files: [new File(['1'], 'y.txt')] },
      trash.filesDir,
      false,
    );
    expect(result).toEqual({ done: [], failed: [{ path: 'y.txt', code: 'EINVAL' }] });
    expect(await trash.list()).toEqual([]);
  });

  it('moves or copies dragged items and imports computer files elsewhere', async () => {
    const fs = makeFs();
    await fs.writeFile('/a/x.txt', 'x');
    const trash = createTrash({ fs, home: '/a' });
    expect(
      (await dropItems(fs, trash, { paths: ['/a/x.txt'], files: [] }, '/a/b', true)).done,
    ).toEqual(['/a/b/x.txt']);
    expect(await fs.exists('/a/x.txt')).toBe(true);
    expect(
      (
        await dropItems(
          fs,
          trash,
          { paths: null, files: [new File(['1'], 'y.txt')] },
          '/a/b',
          false,
        )
      ).done,
    ).toEqual(['/a/b/y.txt']);
  });
});
