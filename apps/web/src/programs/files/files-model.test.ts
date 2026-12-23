import type { Stat } from '@portfolio/kernel';
import { describe, expect, it } from 'vitest';
import { createNavigation, formatSize, sortEntries } from './files-model.ts';

const stat = (name: string, kind: 'file' | 'directory', size = 0, mtime = 0): Stat => ({
  path: `/x/${name}`,
  name,
  kind,
  size,
  mtime,
  mime: kind === 'directory' ? 'inode/directory' : 'text/plain',
  origin: 'user',
});

describe('createNavigation', () => {
  it('keeps its own back/forward history', () => {
    let nav = createNavigation('/home/ana');
    expect(nav).toMatchObject({ current: '/home/ana', canBack: false, canForward: false });
    nav = nav.go('/home/ana/Documents');
    nav = nav.go('/home/ana/Documents/cv');
    expect(nav.canBack).toBe(true);
    nav = nav.back();
    expect(nav.current).toBe('/home/ana/Documents');
    expect(nav.canForward).toBe(true);
    nav = nav.forward();
    expect(nav.current).toBe('/home/ana/Documents/cv');
    nav = nav.back().go('/etc');
    expect(nav.canForward).toBe(false);
    expect(nav.up().current).toBe('/');
    expect(nav.up().up().current).toBe('/');
    expect(createNavigation('/').back().current).toBe('/');
  });
});

describe('sortEntries', () => {
  it('puts folders first and sorts names naturally', () => {
    const entries = [
      stat('b', 'file'),
      stat('Pasta', 'directory'),
      stat('a10', 'file'),
      stat('a2', 'file'),
    ];
    expect(sortEntries(entries, 'name', 'asc').map((e) => e.name)).toEqual([
      'Pasta',
      'a2',
      'a10',
      'b',
    ]);
    expect(sortEntries(entries, 'name', 'desc').map((e) => e.name)).toEqual([
      'Pasta',
      'b',
      'a10',
      'a2',
    ]);
  });

  it('sorts by size and date', () => {
    const entries = [stat('a', 'file', 30, 1), stat('b', 'file', 10, 3), stat('c', 'file', 20, 2)];
    expect(sortEntries(entries, 'size', 'asc').map((e) => e.name)).toEqual(['b', 'c', 'a']);
    expect(sortEntries(entries, 'mtime', 'desc').map((e) => e.name)).toEqual(['b', 'c', 'a']);
  });
});

describe('formatSize', () => {
  it('uses decimal units like GNOME', () => {
    expect(formatSize(0, 'pt-BR')).toBe('0 bytes');
    expect(formatSize(1, 'en')).toBe('1 byte');
    expect(formatSize(999, 'en')).toBe('999 bytes');
    expect(formatSize(1500, 'pt-BR')).toBe('1,5 kB');
    expect(formatSize(1500, 'en')).toBe('1.5 kB');
    expect(formatSize(2_340_000, 'en')).toBe('2.3 MB');
  });
});
