import type { Stat } from '@portfolio/kernel';
import { expect, it } from 'vitest';
import { siblingImages, step, zoomFrom } from './gallery.ts';

const stat = (name: string, mime: string, kind: 'file' | 'directory' = 'file'): Stat => ({
  path: `/p/${name}`,
  name,
  kind,
  size: 1,
  mtime: 0,
  mime,
  origin: 'user',
});

it('lists the image files of the folder in natural order', () => {
  const entries = [
    stat('a10.png', 'image/png'),
    stat('notes.md', 'text/markdown'),
    stat('a2.jpg', 'image/jpeg'),
    stat('fotos', 'inode/directory', 'directory'),
  ];
  expect(siblingImages(entries, '/p/a10.png')).toEqual({
    list: ['/p/a2.jpg', '/p/a10.png'],
    index: 1,
  });
});

it('wraps around in both directions', () => {
  expect(step(2, 3, 1)).toBe(0);
  expect(step(0, 3, -1)).toBe(2);
  expect(step(1, 3, 1)).toBe(2);
});

it('zooms from the size actually shown when the image fits the window', () => {
  // A 600px image shown 300px wide (50%): zooming out shrinks it instead of jumping to 80%.
  expect(zoomFrom('fit', { shownWidth: 300, naturalWidth: 600 }, 1 / 1.25)).toBeCloseTo(0.4);
  // A 4000px photo shown at 20% never grows on zoom out (fit is already below the 25% floor).
  expect(zoomFrom('fit', { shownWidth: 800, naturalWidth: 4000 }, 1 / 1.25)).toBeCloseTo(0.2);
  expect(zoomFrom('fit', { shownWidth: 800, naturalWidth: 4000 }, 1.25)).toBeCloseTo(0.25);
  expect(zoomFrom(2, { shownWidth: 800, naturalWidth: 4000 }, 1.25)).toBeCloseTo(2.5);
  // Image not loaded yet: fall back to 100%.
  expect(zoomFrom('fit', { shownWidth: 0, naturalWidth: 0 }, 1.25)).toBeCloseTo(1.25);
});
