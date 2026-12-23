import { expect, it } from 'vitest';
import { completeLine } from './completion.ts';

const names = ['cat', 'cd', 'clear', 'ls'];
const listDir = (dir: string) =>
  Promise.resolve(
    dir === '/home/ana'
      ? [
          { name: 'Documents', kind: 'directory' as const },
          { name: 'Downloads', kind: 'directory' as const },
          { name: 'notes.md', kind: 'file' as const },
        ]
      : [],
  );

it('completes command names and paths', async () => {
  expect(await completeLine('cl', { names, cwd: '/home/ana', home: '/home/ana', listDir })).toEqual(
    {
      line: 'clear ',
      candidates: ['clear'],
    },
  );
  expect(await completeLine('c', { names, cwd: '/home/ana', home: '/home/ana', listDir })).toEqual({
    line: 'c',
    candidates: ['cat', 'cd', 'clear'],
  });
  expect(
    await completeLine('cat no', { names, cwd: '/home/ana', home: '/home/ana', listDir }),
  ).toEqual({
    line: 'cat notes.md ',
    candidates: ['notes.md'],
  });
  expect(await completeLine('cd ~/Do', { names, cwd: '/tmp', home: '/home/ana', listDir })).toEqual(
    {
      line: 'cd ~/Do',
      candidates: ['Documents/', 'Downloads/'],
    },
  );
  expect(
    await completeLine('cd ~/Doc', { names, cwd: '/tmp', home: '/home/ana', listDir }),
  ).toEqual({
    line: 'cd ~/Documents/',
    candidates: ['Documents/'],
  });
});

it('escapes names with spaces and completes words typed with escapes or quotes', async () => {
  const docs = (dir: string) =>
    Promise.resolve(
      dir === '/home/ana/Documents'
        ? [
            { name: 'Sobre mim.md', kind: 'file' as const },
            { name: 'Sobre nós', kind: 'directory' as const },
          ]
        : [],
    );
  const deps = { names, cwd: '/home/ana', home: '/home/ana', listDir: docs };
  expect(await completeLine('cat Documents/Sobre\\ m', deps)).toEqual({
    line: 'cat Documents/Sobre\\ mim.md ',
    candidates: ['Sobre mim.md'],
  });
  expect(await completeLine('cat "Documents/Sobre m', deps)).toEqual({
    line: 'cat Documents/Sobre\\ mim.md ',
    candidates: ['Sobre mim.md'],
  });
  expect(await completeLine('cd Documents/Sobre\\ n', deps)).toEqual({
    line: 'cd Documents/Sobre\\ nós/',
    candidates: ['Sobre nós/'],
  });
  expect((await completeLine('cat Documents/So', deps)).line).toBe('cat Documents/Sobre\\ ');
});
