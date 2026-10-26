import { expect, it } from 'vitest';
import { VfsError, isVfsError } from './errors.ts';

it('identifies vfs errors by code', () => {
  const error = new VfsError('ENOENT', '/x');
  expect(error.message).toBe('ENOENT: /x');
  expect(isVfsError(error)).toBe(true);
  expect(isVfsError(error, 'ENOENT')).toBe(true);
  expect(isVfsError(error, 'EEXIST')).toBe(false);
  expect(isVfsError(new Error('x'))).toBe(false);
});
