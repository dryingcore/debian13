import { afterEach, describe, expect, it, vi } from 'vitest';
import { createIdbSettingsPort } from './idb-settings-port.ts';
import { createIdbWritableStore } from './idb-writable-store.ts';

describe('IndexedDB adapters', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('stores files and lists direct children', async () => {
    const store = await createIdbWritableStore('t1');
    await store.put('/a/b.txt', { kind: 'file', data: new Uint8Array([1]), mtime: 1 });
    await store.put('/a/c', { kind: 'directory', mtime: 1 });
    await store.put('/a/c/d', { kind: 'whiteout', mtime: 1 });
    expect((await store.listChildren('/a')).sort()).toEqual(['b.txt', 'c']);
    const entry = await store.get('/a/b.txt');
    expect(entry).toMatchObject({ kind: 'file', mtime: 1 });
    // IndexedDB clones across realms (jsdom vs Node), so compare bytes rather than identity.
    expect(Array.from(entry?.data ?? [])).toEqual([1]);
    await store.delete('/a/b.txt');
    expect(await store.get('/a/b.txt')).toBeUndefined();
    await store.clear();
    expect(await store.listChildren('/a')).toEqual([]);
  });

  it('maps quota errors to ENOSPC without leaving partial files', async () => {
    const store = await createIdbWritableStore('t2');
    vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(() => {
      throw new DOMException('quota', 'QuotaExceededError');
    });
    await expect(
      store.put('/a/grande.bin', { kind: 'file', data: new Uint8Array(8), mtime: 1 }),
    ).rejects.toMatchObject({ code: 'ENOSPC', path: '/a/grande.bin' });
    vi.restoreAllMocks();
    expect(await store.get('/a/grande.bin')).toBeUndefined();
  });

  it('persists settings', async () => {
    const port = await createIdbSettingsPort('t3');
    expect(await port.read()).toBeUndefined();
    await port.write({ appearance: { theme: 'dark' } } as never);
    expect(await (await createIdbSettingsPort('t3')).read()).toEqual({
      appearance: { theme: 'dark' },
    });
    await port.clear();
    expect(await port.read()).toBeUndefined();
  });
});
