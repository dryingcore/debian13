import { expect, it } from 'vitest';
import { lex } from './lexer.ts';

const env = { HOME: '/home/ana', USER: 'ana', '?': '0' };
const words = (input: string) => {
  const tokens = lex(input, env);
  if ('error' in tokens) throw new Error(tokens.error);
  return tokens.map((t) => t.value);
};

it('splits words with quotes, escapes and expansion', () => {
  expect(words(`echo "a b" 'c $HOME' $HOME`)).toEqual(['echo', 'a b', 'c $HOME', '/home/ana']);
  expect(words('cat a\\ b.md')).toEqual(['cat', 'a b.md']);
  expect(words('cd ~/Docs')).toEqual(['cd', '/home/ana/Docs']);
  expect(words('echo "~" $? ${USER}x')).toEqual(['echo', '~', '0', 'anax']);
});

it('recognizes operators', () => {
  const tokens = lex('ls|grep a>out.txt&&echo ok;pwd >> log', env);
  expect(Array.isArray(tokens) && tokens.map((t) => `${t.type}:${t.value}`)).toEqual([
    'word:ls',
    'op:|',
    'word:grep',
    'word:a',
    'op:>',
    'word:out.txt',
    'op:&&',
    'word:echo',
    'word:ok',
    'op:;',
    'word:pwd',
    'op:>>',
    'word:log',
  ]);
});

it('reports unterminated quotes', () => {
  expect(lex('echo "oi', env)).toEqual({ error: 'unterminated-quote' });
});
