import { describe, expect, it } from 'vitest';
import {
  basename,
  dirname,
  extname,
  isSameOrDescendant,
  join,
  normalize,
  resolvePath,
} from './paths.ts';

describe('paths', () => {
  it('normalizes separators, dots and unicode form', () => {
    expect(normalize('/home//ana/./Docs/../Área')).toBe('/home/ana/Área');
    expect(normalize('/home/ana/Área')).toBe(normalize('/home/ana/Área'));
    expect(normalize('/home/ana/')).toBe('/home/ana');
    expect(normalize('/')).toBe('/');
    expect(normalize('/..')).toBe('/');
  });

  it('rejects relative paths', () => {
    expect(() => normalize('relativo')).toThrow(expect.objectContaining({ code: 'EINVAL' }));
  });

  it('splits and joins', () => {
    expect(join('/home/ana', 'Documents', 'cv.md')).toBe('/home/ana/Documents/cv.md');
    expect(dirname('/home/ana/cv.md')).toBe('/home/ana');
    expect(dirname('/home')).toBe('/');
    expect(basename('/home/ana/cv.md')).toBe('cv.md');
    expect(basename('/')).toBe('');
    expect(extname('/x/cv.md')).toBe('.md');
    expect(extname('/x/.bashrc')).toBe('');
    expect(extname('/x/Makefile')).toBe('');
  });

  it('resolves relative input against cwd and home', () => {
    expect(resolvePath('/etc', '~/Desktop', '/home/ana')).toBe('/home/ana/Desktop');
    expect(resolvePath('/etc', '~', '/home/ana')).toBe('/home/ana');
    expect(resolvePath('/home/ana', '../bob', '/home/ana')).toBe('/home/bob');
    expect(resolvePath('/home/ana', '/tmp', '/home/ana')).toBe('/tmp');
  });

  it('checks ancestry by whole segments', () => {
    expect(isSameOrDescendant('/a/b/c', '/a/b')).toBe(true);
    expect(isSameOrDescendant('/a/b', '/a/b')).toBe(true);
    expect(isSameOrDescendant('/a/bc', '/a/b')).toBe(false);
    expect(isSameOrDescendant('/x', '/')).toBe(true);
  });
});
