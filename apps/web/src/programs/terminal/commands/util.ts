import { isVfsError } from '@portfolio/kernel';
import type { TranslationKey } from '@portfolio/i18n';
import type { Command, CommandContext } from '../shell/types.ts';

export const BLUE = '\x1b[1;34m';
export const GREEN = '\x1b[1;32m';
export const RED = '\x1b[1;31m';
export const RESET = '\x1b[0m';

/** Splits `-la -n 3 file` style arguments: single-letter flags and the remaining operands. */
export function parseArgs(args: readonly string[], valued: readonly string[] = []) {
  const flags = new Set<string>();
  const values: Record<string, string> = {};
  const operands: string[] = [];
  for (let i = 0; i < args.length; i++) {
    const arg = args[i] ?? '';
    if (arg.startsWith('-') && arg.length > 1 && !/^-\d/.test(arg)) {
      for (const flag of arg.slice(1)) {
        if (valued.includes(flag)) values[flag] = args[++i] ?? '';
        else flags.add(flag);
      }
    } else {
      operands.push(arg);
    }
  }
  return { flags, values, operands };
}

/** Prints `cmd: path: <reason>` for VFS errors (coreutils style) and returns exit status 1. */
export function fail(ctx: CommandContext, cmd: string, path: string, error: unknown): number {
  const reason = isVfsError(error) ? ctx.program.t(`terminal.errors.${error.code}`) : String(error);
  ctx.stderr(`${cmd}: ${path}: ${reason}\n`);
  return 1;
}

export function define(name: string, run: Command['run'], summaryKey?: TranslationKey): Command {
  return { name, summaryKey: summaryKey ?? (`terminal.help.${name}` as TranslationKey), run };
}

/** Text of the input files, or stdin when there are none. */
export async function readInputs(
  ctx: CommandContext,
  cmd: string,
  files: readonly string[],
): Promise<string | null> {
  if (files.length === 0) return ctx.stdin;
  let text = '';
  for (const file of files) {
    try {
      text += await ctx.program.fs.readText(ctx.resolve(file));
    } catch (error) {
      fail(ctx, cmd, file, error);
      return null;
    }
  }
  return text;
}

export const lines = (text: string) => (text.endsWith('\n') ? text.slice(0, -1) : text).split('\n');
