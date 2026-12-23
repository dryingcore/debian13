import { beforeEach, describe, expect, it } from 'vitest';
import { createEventBus } from '../events/bus.ts';
import type { KernelEvents } from '../events/kernel-events.ts';
import { createBaseLayer } from './base-layer.ts';
import { createMemoryStore } from './memory-store.ts';
import { VfsError } from './errors.ts';
import { createOverlayFs, type FileSystem } from './overlay-fs.ts';
import type { BaseDiskManifest, FsChange } from './types.ts';

const dir = { kind: 'directory', mtime: 0 } as const;
const manifest: BaseDiskManifest = {
  version: 't',
  entries: {
    '/': dir,
    '/etc': dir,
    '/etc/hostname': {
      kind: 'file',
      mtime: 0,
      size: 7,
      source: { type: 'inline', text: 'debian\n' },
    },
    '/home': dir,
    '/home/ana': dir,
    '/home/ana/Documents': dir,
    '/home/ana/Documents/cv.md': {
      kind: 'file',
      mtime: 0,
      size: 8,
      source: { type: 'inline', text: 'original' },
    },
  },
};

describe('createOverlayFs', () => {
  let fs: FileSystem;
  let busEvents: FsChange[];

  beforeEach(() => {
    const bus = createEventBus<KernelEvents>();
    busEvents = [];
    bus.on('fs:changed', (c) => busEvents.push(c));
    fs = createOverlayFs({
      base: createBaseLayer(manifest, () => Promise.reject(new Error('no fetch'))),
      store: createMemoryStore(),
      bus,
      now: () => 42,
    });
  });

  it('reads base files and stats them', async () => {
    expect(await fs.readText('/home/ana/Documents/cv.md')).toBe('original');
    expect(await fs.stat('/home/ana/Documents/cv.md')).toEqual({
      path: '/home/ana/Documents/cv.md',
      name: 'cv.md',
      kind: 'file',
      size: 8,
      mtime: 0,
      mime: 'text/markdown',
      origin: 'base',
    });
  });

  it('copies up on write, whiteouts on delete and resets', async () => {
    await fs.writeFile('/home/ana/Documents/cv.md', 'novo');
    expect(await fs.readText('/home/ana/Documents/cv.md')).toBe('novo');
    expect(await fs.stat('/home/ana/Documents/cv.md')).toMatchObject({
      origin: 'user',
      size: 4,
      mtime: 42,
    });
    await fs.rm('/home/ana/Documents/cv.md');
    expect(await fs.exists('/home/ana/Documents/cv.md')).toBe(false);
    expect(await fs.readdir('/home/ana/Documents')).toEqual([]);
    await fs.reset();
    expect(await fs.readText('/home/ana/Documents/cv.md')).toBe('original');
  });

  it('reports posix errors', async () => {
    await expect(fs.writeFile('/nao/existe/x.txt', 'a')).rejects.toMatchObject({ code: 'ENOENT' });
    await expect(fs.writeFile('/etc/hostname/x', 'a')).rejects.toMatchObject({ code: 'ENOTDIR' });
    await expect(fs.writeFile('/home/ana', 'a')).rejects.toMatchObject({ code: 'EISDIR' });
    await expect(fs.writeFile('/etc/hostname', 'a', { createOnly: true })).rejects.toMatchObject({
      code: 'EEXIST',
    });
    await expect(fs.mkdir('/home/ana/Documents')).rejects.toMatchObject({ code: 'EEXIST' });
    await expect(fs.mkdir('/a/b')).rejects.toMatchObject({ code: 'ENOENT' });
    await expect(fs.rm('/home/ana')).rejects.toMatchObject({ code: 'ENOTEMPTY' });
    await expect(fs.rm('/nope')).rejects.toMatchObject({ code: 'ENOENT' });
    await expect(fs.readFile('/home/ana')).rejects.toMatchObject({ code: 'EISDIR' });
    await expect(fs.readdir('/etc/hostname')).rejects.toMatchObject({ code: 'ENOTDIR' });
    await expect(fs.stat('/nope')).rejects.toMatchObject({ code: 'ENOENT' });
  });

  it('creates directories recursively', async () => {
    await fs.mkdir('/a/b/c', { recursive: true });
    await fs.mkdir('/a/b/c', { recursive: true });
    expect((await fs.stat('/a/b/c')).kind).toBe('directory');
  });

  it('refuses to move a folder into itself or over an existing entry', async () => {
    await expect(fs.rename('/home/ana/Documents', '/home/ana/Documents/sub')).rejects.toMatchObject(
      { code: 'EINVAL' },
    );
    await fs.writeFile('/home/ana/a.txt', 'a');
    await expect(fs.rename('/home/ana/a.txt', '/home/ana/Documents/cv.md')).rejects.toMatchObject({
      code: 'EEXIST',
    });
  });

  it('renames whole base directories', async () => {
    await fs.rename('/home/ana/Documents', '/home/ana/Docs');
    expect((await fs.readdir('/home/ana/Docs')).map((s) => s.name)).toEqual(['cv.md']);
    expect(await fs.readText('/home/ana/Docs/cv.md')).toBe('original');
    expect(await fs.exists('/home/ana/Documents')).toBe(false);
    expect(busEvents.at(-1)).toEqual({
      path: '/home/ana/Docs',
      kind: 'rename',
      oldPath: '/home/ana/Documents',
    });
  });

  it('copies trees and removes them recursively', async () => {
    await fs.copy('/home/ana/Documents', '/home/ana/Copy');
    expect(await fs.readText('/home/ana/Copy/cv.md')).toBe('original');
    await expect(fs.copy('/home/ana/Documents', '/home/ana/Copy')).rejects.toMatchObject({
      code: 'EEXIST',
    });
    await fs.rm('/home/ana/Copy', { recursive: true });
    expect(await fs.exists('/home/ana/Copy')).toBe(false);
    await fs.rm('/home/ana/Documents', { recursive: true });
    await fs.mkdir('/home/ana/Documents');
    expect(await fs.readdir('/home/ana/Documents')).toEqual([]);
  });

  it('leaves no half-copied tree behind when a rename or copy fails midway', async () => {
    const store = createMemoryStore();
    let full = false;
    const flaky = {
      ...store,
      put: (path: string, value: Parameters<typeof store.put>[1]) =>
        full && path.endsWith('/z.txt')
          ? Promise.reject(new VfsError('ENOSPC', path))
          : store.put(path, value),
    };
    const local = createOverlayFs({
      base: createBaseLayer(manifest, () => Promise.reject(new Error('no fetch'))),
      store: flaky,
      bus: createEventBus<KernelEvents>(),
      now: () => 42,
    });
    await local.writeFile('/home/ana/Documents/a.txt', 'a');
    await local.writeFile('/home/ana/Documents/z.txt', 'z');
    full = true;
    await expect(local.rename('/home/ana/Documents', '/home/ana/Docs')).rejects.toMatchObject({
      code: 'ENOSPC',
    });
    expect(await local.exists('/home/ana/Docs')).toBe(false);
    expect((await local.readdir('/home/ana/Documents')).map((e) => e.name)).toEqual([
      'a.txt',
      'cv.md',
      'z.txt',
    ]);
    await expect(local.copy('/home/ana/Documents', '/home/ana/Copy')).rejects.toMatchObject({
      code: 'ENOSPC',
    });
    expect(await local.exists('/home/ana/Copy')).toBe(false);
  });

  it('sorts readdir numerically and treats NFD names as NFC', async () => {
    await fs.writeFile('/home/ana/a10.txt', '');
    await fs.writeFile('/home/ana/a2.txt', '');
    await fs.writeFile('/home/ana/Área.txt', 'x');
    expect(await fs.readText('/home/ana/Área.txt')).toBe('x');
    expect((await fs.readdir('/home/ana')).map((s) => s.name)).toEqual([
      'a2.txt',
      'a10.txt',
      'Área.txt',
      'Documents',
    ]);
  });

  it('makes concurrent create-only writes atomic', async () => {
    const results = await Promise.allSettled([
      fs.writeFile('/home/ana/x.txt', 'A', { createOnly: true }),
      fs.writeFile('/home/ana/x.txt', 'B', { createOnly: true }),
    ]);
    expect(results.map((r) => r.status).sort()).toEqual(['fulfilled', 'rejected']);
    expect(results.find((r) => r.status === 'rejected')).toMatchObject({
      reason: { code: 'EEXIST' },
    });
    expect(await fs.readText('/home/ana/x.txt')).toBe('A');
  });

  it('notifies watchers of the parent directory', async () => {
    const changes: FsChange[] = [];
    const off = fs.watch('/home/ana', (c) => changes.push(c));
    await fs.mkdir('/home/ana/Nova pasta');
    await fs.writeFile('/etc/x', '1');
    off();
    await fs.mkdir('/home/ana/Outra');
    expect(changes).toEqual([{ path: '/home/ana/Nova pasta', kind: 'create' }]);
  });
});
