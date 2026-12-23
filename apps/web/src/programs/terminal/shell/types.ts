import type { TranslationKey } from '@portfolio/i18n';
import type { ProgramContext } from '../../sdk/index.ts';

export type Operator = '|' | '>' | '>>' | ';' | '&&';
export type Token = { type: 'word'; value: string } | { type: 'op'; value: Operator };

export interface SimpleCommand {
  name: string;
  args: string[];
}

export interface Pipeline {
  commands: SimpleCommand[];
  redirect?: { mode: '>' | '>>'; path: string };
  /** How this pipeline connects to the next one. */
  next?: ';' | '&&';
}

export interface CommandIO {
  stdin: string;
  stdout: (text: string) => void;
  stderr: (text: string) => void;
}

export interface CommandContext extends CommandIO {
  args: string[];
  cwd: string;
  setCwd: (path: string) => void;
  env: Record<string, string>;
  /** Aborted when the user presses Ctrl+C: long-running commands should stop early. */
  signal: AbortSignal;
  program: ProgramContext;
  history: readonly string[];
  clear: () => void;
  /** Resolves a path argument against the current directory and `~`. */
  resolve: (path: string) => string;
}

export interface Command {
  name: string;
  /** One-line description shown by `help` / `man`. */
  summaryKey: TranslationKey;
  run: (ctx: CommandContext) => Promise<number>;
}
