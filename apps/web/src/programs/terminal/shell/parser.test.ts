import { expect, it } from 'vitest';
import { lex } from './lexer.ts';
import { parse } from './parser.ts';

const parseLine = (line: string) => {
  const tokens = lex(line, {});
  if ('error' in tokens) throw new Error(tokens.error);
  return parse(tokens);
};

it('parses pipelines, redirects and separators', () => {
  expect(parseLine('ls | grep a > out.txt && echo ok')).toEqual([
    {
      commands: [
        { name: 'ls', args: [] },
        { name: 'grep', args: ['a'] },
      ],
      redirect: { mode: '>', path: 'out.txt' },
      next: '&&',
    },
    { commands: [{ name: 'echo', args: ['ok'] }] },
  ]);
  expect(parseLine('')).toEqual([]);
  expect(parseLine('pwd;')).toEqual([{ commands: [{ name: 'pwd', args: [] }], next: ';' }]);
});

it('rejects dangling operators', () => {
  expect(parseLine('| ls')).toEqual({ error: 'syntax', near: '|' });
  expect(parseLine('ls >')).toEqual({ error: 'syntax', near: '>' });
});
