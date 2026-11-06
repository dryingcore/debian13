import type { Stat } from '@portfolio/kernel';
import { expect, it } from 'vitest';
import { siblingImages, step } from './gallery.ts';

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
