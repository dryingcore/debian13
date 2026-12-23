import type { Operator, Token } from './types.ts';

export type LexError = { error: 'unterminated-quote' };

const OPERATORS: readonly Operator[] = ['>>', '&&', '|', '>', ';'];
const NAME = /^[A-Za-z_][A-Za-z0-9_]*|^\?/;

/**
 * Bash-like tokenizer: single quotes are literal, double quotes expand `$VAR`, backslash escapes,
 * `~` at the start of an unquoted word expands to `$HOME`.
 */
export function lex(input: string, env: Readonly<Record<string, string>>): Token[] | LexError {
  const tokens: Token[] = [];
  let word = '';
  let inWord = false;
  let i = 0;

  const flush = () => {
    if (inWord) tokens.push({ type: 'word', value: word });
    word = '';
    inWord = false;
  };

  const expand = (from: number): number => {
    const rest = input.slice(from + 1);
    if (rest.startsWith('{')) {
      const end = rest.indexOf('}');
      if (end > 0) {
        word += env[rest.slice(1, end)] ?? '';
        return from + end + 2;
      }
    }
    const match = NAME.exec(rest);
    if (!match) {
      word += '$';
      return from + 1;
    }
    word += env[match[0]] ?? '';
    return from + 1 + match[0].length;
  };

  while (i < input.length) {
    const char = input[i] ?? '';
    if (/\s/.test(char)) {
      flush();
      i++;
      continue;
    }
    const op = OPERATORS.find((o) => input.startsWith(o, i));
    if (op) {
      flush();
      tokens.push({ type: 'op', value: op });
      i += op.length;
      continue;
    }
    if (char === '\\') {
      word += input[i + 1] ?? '';
      inWord = true;
      i += 2;
      continue;
    }
    if (char === "'") {
      const end = input.indexOf("'", i + 1);
      if (end === -1) return { error: 'unterminated-quote' };
      word += input.slice(i + 1, end);
      inWord = true;
      i = end + 1;
      continue;
    }
    if (char === '"') {
      inWord = true;
      i++;
      while (i < input.length && input[i] !== '"') {
        if (
          input[i] === '\\' &&
          (input[i + 1] === '"' || input[i + 1] === '\\' || input[i + 1] === '$')
        ) {
          word += input[i + 1] ?? '';
          i += 2;
        } else if (input[i] === '$') {
          i = expand(i);
        } else {
          word += input[i] ?? '';
          i++;
        }
      }
      if (i >= input.length) return { error: 'unterminated-quote' };
      i++;
      continue;
    }
    if (char === '$') {
      inWord = true;
      i = expand(i);
      continue;
    }
    if (
      char === '~' &&
      !inWord &&
      (input[i + 1] === undefined || input[i + 1] === '/' || /\s/.test(input[i + 1] ?? ''))
    ) {
      word += env['HOME'] ?? '~';
      inWord = true;
      i++;
      continue;
    }
    word += char;
    inWord = true;
    i++;
  }
  flush();
  return tokens;
}
