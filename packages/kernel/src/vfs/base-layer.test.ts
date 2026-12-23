import { expect, it, vi } from 'vitest';
import { createBaseLayer } from './base-layer.ts';
import type { BaseDiskManifest } from './types.ts';

const manifest: BaseDiskManifest = {
  version: 't',
  entries: {
    '/': { kind: 'directory', mtime: 0 },
    '/etc': { kind: 'directory', mtime: 0 },
    '/etc/hostname': {
      kind: 'file',
      mtime: 0,
      size: 7,
      source: { type: 'inline', text: 'debian\n' },
    },
    '/home': { kind: 'directory', mtime: 0 },
    '/home/ana': { kind: 'directory', mtime: 0 },
    '/home/ana/Documents': { kind: 'directory', mtime: 0 },
    '/home/ana/Desktop': { kind: 'directory', mtime: 0 },
    '/home/ana/w.svg': {
      kind: 'file',
      mtime: 0,
      size: 3,
      source: { type: 'url', url: '/disk/w.svg' },
    },
  },
};

it('lists children sorted by name', () => {
  const layer = createBaseLayer(manifest, () => Promise.resolve(new Uint8Array()));
  expect(layer.children('/home/ana')).toEqual(['Desktop', 'Documents', 'w.svg']);
  expect(layer.children('/nope')).toEqual([]);
  expect(layer.stat('/etc')?.kind).toBe('directory');
});

it('reads inline and fetched files, caching fetches', async () => {
  const fetchBytes = vi.fn(() => Promise.resolve(new Uint8Array([60, 115, 62])));
  const layer = createBaseLayer(manifest, fetchBytes);
  expect(new TextDecoder().decode(await layer.read('/etc/hostname'))).toBe('debian\n');
  await layer.read('/home/ana/w.svg');
  await layer.read('/home/ana/w.svg');
  expect(fetchBytes).toHaveBeenCalledTimes(1);
  expect(fetchBytes).toHaveBeenCalledWith('/disk/w.svg');
  await expect(layer.read('/nope')).rejects.toMatchObject({ code: 'ENOENT' });
});
