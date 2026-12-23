import { isVfsError, resolvePath } from '@portfolio/kernel';
import type { ProgramContext } from '../../sdk/index.ts';
import { lex } from './lexer.ts';
import { parse } from './parser.ts';
import type { Command, Pipeline } from './types.ts';

/** Real programs a visitor might try that only exist in the (future) VM. */
const SIMULATED = new Set([
  'python',
  'python3',
  'gcc',
  'cc',
  'node',
  'npm',
  'sudo',
  'vim',
  'vi',
  'nano',
  'ssh',
  'git',
  'make',
]);

export interface Shell {
  cwd: () => string;
  run: (line: string) => Promise<number>;
  /** Ctrl+C: stops the running line (exit 130) and silences whatever it still prints. */
  interrupt: () => void;
  history: () => readonly string[];
  commandNames: () => string[];
}

export interface ShellDeps {
  program: ProgramContext;
  commands: readonly Command[];
  /** Terminal output (stdout and stderr of the last pipeline stage). */
  write: (text: string) => void;
  clear: () => void;
  cwd?: string;
}

/** Marks a `$VAR` reference in lexed words; it is expanded only when its pipeline runs. */
const MARK = '\u0000';
const deferredEnv = new Proxy<Record<string, string>>(
  {},
  {
    get: (_target, key) => (typeof key === 'string' ? `${MARK}${key}${MARK}` : undefined),
  },
);

export function createShell(deps: ShellDeps): Shell {
  const { program } = deps;
  // Read on every call: the program context follows the system language.
  const t: ProgramContext['t'] = (...args) => program.t(...args);
  const registry = new Map(deps.commands.map((c) => [c.name, c]));
  const history: string[] = [];
  let cwd = deps.cwd ?? program.home;
  const env: Record<string, string> = {
    HOME: program.home,
    USER: program.user.username,
    PWD: cwd,
    '?': '0',
  };
  const resolve = (path: string) => resolvePath(cwd, path, program.home);
  // Lexed words alternate text and marked names: "a" MARK "PWD" MARK "b" → odd parts are names.
  const expand = (word: string) =>
    word
      .split(MARK)
      .map((part, index) => (index % 2 === 1 ? (env[part] ?? '') : part))
      .join('');
  let controller: AbortController | null = null;

  const readOrEmpty = async (path: string) => {
    try {
      return await program.fs.readText(path);
    } catch (error) {
      if (isVfsError(error, 'ENOENT')) return '';
      throw error;
    }
  };

  async function runPipeline(raw: Pipeline, signal: AbortSignal): Promise<number> {
    const pipeline: Pipeline = {
      ...raw,
      commands: raw.commands.map((c) => ({ name: expand(c.name), args: c.args.map(expand) })),
      ...(raw.redirect && { redirect: { ...raw.redirect, path: expand(raw.redirect.path) } }),
    };
    const write = (text: string) => {
      if (!signal.aborted) deps.write(text);
    };
    let stdin = '';
    let status = 0;
    for (const [index, command] of pipeline.commands.entries()) {
      const last = index === pipeline.commands.length - 1;
      let captured = '';
      const stdout =
        last && !pipeline.redirect
          ? write
          : (text: string) => {
              captured += text;
            };
      const stderr = write;
      const implementation = registry.get(command.name);
      if (!implementation) {
        stderr(
          `${t(SIMULATED.has(command.name) ? 'terminal.simulated' : 'terminal.notFound', { name: command.name })}\n`,
        );
        status = 127;
      } else {
        try {
          status = await implementation.run({
            args: command.args,
            stdin,
            stdout,
            stderr,
            cwd,
            setCwd: (path) => {
              cwd = path;
              env['PWD'] = path;
            },
            env,
            signal,
            program,
            history,
            clear: deps.clear,
            resolve,
          });
        } catch (error) {
          stderr(`${command.name}: ${error instanceof Error ? error.message : String(error)}\n`);
          status = 1;
        }
      }
      stdin = captured;
      if (signal.aborted) return 130;
    }
    if (pipeline.redirect) {
      const path = resolve(pipeline.redirect.path);
      try {
        const previous = pipeline.redirect.mode === '>>' ? await readOrEmpty(path) : '';
        await program.fs.writeFile(path, previous + stdin);
      } catch (error) {
        write(
          `bash: ${pipeline.redirect.path}: ${isVfsError(error) ? t(`vfs.errors.${error.code}`) : String(error)}\n`,
        );
        return 1;
      }
    }
    return status;
  }

  return {
    cwd: () => cwd,
    history: () => history,
    commandNames: () => [...registry.keys()].sort(),
    async run(line) {
      if (line.trim()) history.push(line);
      const tokens = lex(line.replaceAll(MARK, ''), deferredEnv);
      if ('error' in tokens) {
        deps.write(`${t('terminal.unterminatedQuote')}\n`);
        env['?'] = '2';
        return 2;
      }
      const pipelines = parse(tokens);
      if ('error' in pipelines) {
        deps.write(`${t('terminal.syntaxError', { near: pipelines.near })}\n`);
        env['?'] = '2';
        return 2;
      }
      const current = new AbortController();
      controller = current;
      const { signal } = current;
      const interrupted = new Promise<number>((resolveStatus) => {
        signal.addEventListener('abort', () => {
          resolveStatus(130);
        });
      });
      const work = (async () => {
        let status = 0;
        let skip = false;
        for (const pipeline of pipelines) {
          if (!skip) {
            status = await runPipeline(pipeline, signal);
            if (signal.aborted) return 130;
            env['?'] = String(status);
          }
          // Like bash: a failed `a && b` skips b (and further && links), never what follows `;`.
          skip = pipeline.next === '&&' && status !== 0;
        }
        return status;
      })();
      const status = await Promise.race([work, interrupted]);
      if (controller === current) controller = null;
      env['?'] = String(status);
      return status;
    },
    interrupt() {
      controller?.abort();
    },
  };
}
