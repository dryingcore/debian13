import type { Stat } from '@portfolio/kernel';
import { expect, it } from 'vitest';
import { fitRatio, siblingImages, step, zoomFrom } from './gallery.ts';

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

it('zooms from the fit scale and never grows on zoom out, even after several steps', () => {
  // A 600px image shown 300px wide (fit 0.5): zooming out shrinks it instead of jumping to 80%.
  expect(zoomFrom('fit', 0.5, 1 / 1.25)).toBeCloseTo(0.4);
  // A 4000px photo shown at 20%: fit is below the 25% floor, so zoom out stays at 20%...
  expect(zoomFrom('fit', 0.2, 1 / 1.25)).toBeCloseTo(0.2);
  // ...also on the next step, once zoom is a number (fit is remembered, not re-measured).
  expect(zoomFrom(0.2, 0.2, 1 / 1.25)).toBeCloseTo(0.2);
  expect(zoomFrom(0.2, 0.2, 1.25)).toBeCloseTo(0.25);
  expect(zoomFrom(2, 0.2, 1.25)).toBeCloseTo(2.5);
});

it('measures the fit scale from the shown and natural widths', () => {
  expect(fitRatio({ shownWidth: 800, naturalWidth: 4000 })).toBeCloseTo(0.2);
  // Not loaded yet: 100%.
  expect(fitRatio({ shownWidth: 0, naturalWidth: 0 })).toBe(1);
});
