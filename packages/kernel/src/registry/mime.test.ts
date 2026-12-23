import { expect, it } from 'vitest';
import { mimeTypeOf } from './mime.ts';

it('detects mime types by extension, case-insensitively', () => {
  expect(mimeTypeOf('/a/B.JPG', 'file')).toBe('image/jpeg');
  expect(mimeTypeOf('/a/notes.md', 'file')).toBe('text/markdown');
  expect(mimeTypeOf('/a/logo.svg', 'file')).toBe('image/svg+xml');
  expect(mimeTypeOf('/Games/DOOM1.WAD', 'file')).toBe('application/x-doom-wad');
  expect(mimeTypeOf('/a', 'directory')).toBe('inode/directory');
  expect(mimeTypeOf('/a/x', 'file')).toBe('application/octet-stream');
  expect(mimeTypeOf('/a/.bashrc', 'file')).toBe('application/octet-stream');
});
