import { expect, it } from 'vitest';
import { createMemoryStore } from './memory-store.ts';

it('stores entries and lists direct children', async () => {
  const store = createMemoryStore();
  const bytes = new Uint8Array([1, 2]);
  await store.put('/a/b', { kind: 'file', data: bytes, mtime: 1 });
  await store.put('/a/c', { kind: 'directory', mtime: 1 });
  await store.put('/a/c/d', { kind: 'file', data: bytes, mtime: 1 });
  expect((await store.listChildren('/a')).sort()).toEqual(['b', 'c']);
  expect(await store.listChildren('/')).toEqual([]);
  expect(await store.get('/a/b')).toEqual({ kind: 'file', data: bytes, mtime: 1 });
  await store.delete('/a/b');
  expect(await store.get('/a/b')).toBeUndefined();
  await store.clear();
  expect(await store.listChildren('/a')).toEqual([]);
});
