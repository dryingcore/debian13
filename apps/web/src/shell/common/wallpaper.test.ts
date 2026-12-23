import {
  createEventBus,
  createBaseLayer,
  createMemoryStore,
  createOverlayFs,
  type KernelEvents,
} from '@portfolio/kernel';
import { describe, expect, it } from 'vitest';
import { resolveWallpaper, wallpaperPath } from './wallpaper.ts';

const home = '/home/ana';
const dir = { kind: 'directory', mtime: 0 } as const;
const svg = {
  kind: 'file',
  mtime: 0,
  size: 6,
  source: { type: 'inline', text: '<svg/>' },
} as const;

const fs = createOverlayFs({
  base: createBaseLayer(
    {
      version: 't',
      entries: {
        '/': dir,
        '/home': dir,
        [home]: dir,
        [`${home}/Pictures`]: dir,
        [`${home}/Pictures/Wallpapers`]: dir,
        [`${home}/Pictures/Wallpapers/ceratopsian-1920x1080.svg`]: svg,
        [`${home}/Pictures/Wallpapers/ceratopsian-1080x2160.svg`]: svg,
      },
    },
    () => Promise.reject(new Error('no fetch')),
  ),
  store: createMemoryStore(),
  bus: createEventBus<KernelEvents>(),
});

describe('wallpaperPath', () => {
  it('maps built-in wallpapers by form factor', () => {
    expect(wallpaperPath('builtin:ceratopsian', 'desktop', home)).toBe(
      `${home}/Pictures/Wallpapers/ceratopsian-1920x1080.svg`,
    );
    expect(wallpaperPath('builtin:ceratopsian', 'mobile', home)).toBe(
      `${home}/Pictures/Wallpapers/ceratopsian-1080x2160.svg`,
    );
    expect(wallpaperPath('builtin:emerald', 'mobile', home)).toBe(
      `${home}/Pictures/Wallpapers/emerald-1920x1080.svg`,
    );
    expect(wallpaperPath('/home/ana/foto.png', 'desktop', home)).toBe('/home/ana/foto.png');
    expect(wallpaperPath('lixo', 'desktop', home)).toBe(
      `${home}/Pictures/Wallpapers/ceratopsian-1920x1080.svg`,
    );
  });
});

describe('resolveWallpaper', () => {
  it('falls back to Ceratopsian when the value is invalid or the file is gone', async () => {
    const created: Blob[] = [];
    const createUrl = (blob: Blob) => {
      created.push(blob);
      return `blob:${String(created.length)}`;
    };
    expect(await resolveWallpaper('lixo', 'desktop', fs, home, createUrl)).toEqual({
      url: 'blob:1',
      path: `${home}/Pictures/Wallpapers/ceratopsian-1920x1080.svg`,
    });
    expect(created[0]?.type).toBe('image/svg+xml');
    expect(
      (await resolveWallpaper('/home/ana/sumiu.png', 'desktop', fs, home, createUrl)).path,
    ).toBe(`${home}/Pictures/Wallpapers/ceratopsian-1920x1080.svg`);
  });
});
