import type { Command } from '../shell/types.ts';
import { define, lines, parseArgs, readInputs } from './util.ts';

const echo = define('echo', (ctx) => {
  const noNewline = ctx.args[0] === '-n';
  const words = noNewline ? ctx.args.slice(1) : ctx.args;
  ctx.stdout(`${words.join(' ')}${noNewline ? '' : '\n'}`);
  return Promise.resolve(0);
});

const grep = define('grep', async (ctx) => {
  const { flags, operands } = parseArgs(ctx.args);
  const [pattern, ...files] = operands;
  if (pattern === undefined) {
    ctx.stderr(`${ctx.program.t('terminal.missingOperand', { cmd: 'grep' })}\n`);
    return 2;
  }
  const text = await readInputs(ctx, 'grep', files);
  if (text === null) return 2;
  const needle = flags.has('i') ? pattern.toLowerCase() : pattern;
  const matches = lines(text).filter((line) =>
    (flags.has('i') ? line.toLowerCase() : line).includes(needle),
  );
  if (matches.length > 0 && text !== '') ctx.stdout(`${matches.join('\n')}\n`);
  return matches.length > 0 ? 0 : 1;
});

export const TEXT_COMMANDS: readonly Command[] = [echo, grep];
