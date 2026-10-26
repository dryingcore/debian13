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
import { importDroppedFiles, isValidName, pastePaths } from './operations.ts';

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
      failed: [{ path: '/a', code: 'EINVAL' }],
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
