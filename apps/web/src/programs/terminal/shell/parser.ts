import type { Pipeline, SimpleCommand, Token } from './types.ts';

export type ParseError = { error: 'syntax'; near: string };

/** Turns tokens into pipelines joined by `;` / `&&`, each with an optional trailing redirect. */
export function parse(tokens: readonly Token[]): Pipeline[] | ParseError {
  const pipelines: Pipeline[] = [];
  let commands: SimpleCommand[] = [];
  let current: string[] = [];
  let redirect: Pipeline['redirect'];
  let i = 0;

  const endCommand = (near: string): ParseError | null => {
    const [name, ...args] = current;
    if (name === undefined) return { error: 'syntax', near };
    commands.push({ name, args });
    current = [];
    return null;
  };

  while (i < tokens.length) {
    const token = tokens[i];
    if (!token) break;
    if (token.type === 'word') {
      current.push(token.value);
      i++;
      continue;
    }
    if (token.value === '>' || token.value === '>>') {
      const target = tokens[i + 1];
      if (target?.type !== 'word' || current.length === 0)
        return { error: 'syntax', near: token.value };
      redirect = { mode: token.value, path: target.value };
      i += 2;
      continue;
    }
    const failed = endCommand(token.value);
    if (failed) return failed;
    if (token.value === '|') {
      if (tokens[i + 1] === undefined) return { error: 'syntax', near: '|' };
    } else {
      const pipeline: Pipeline = { commands, next: token.value };
      if (redirect) pipeline.redirect = redirect;
      pipelines.push(pipeline);
      commands = [];
      redirect = undefined;
    }
    i++;
  }
  if (current.length > 0) {
    const failed = endCommand('newline');
    if (failed) return failed;
  }
  if (commands.length > 0) {
    const pipeline: Pipeline = { commands };
    if (redirect) pipeline.redirect = redirect;
    pipelines.push(pipeline);
  }
  return pipelines;
}
