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

export function createShell(deps: ShellDeps): Shell {
  const { program } = deps;
  const { t } = program;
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

  const readOrEmpty = async (path: string) => {
    try {
      return await program.fs.readText(path);
    } catch (error) {
      if (isVfsError(error, 'ENOENT')) return '';
      throw error;
    }
  };

  async function runPipeline(pipeline: Pipeline): Promise<number> {
    let stdin = '';
    let status = 0;
    for (const [index, command] of pipeline.commands.entries()) {
      const last = index === pipeline.commands.length - 1;
      let captured = '';
      const stdout =
        last && !pipeline.redirect
          ? deps.write
          : (text: string) => {
              captured += text;
            };
      const stderr = deps.write;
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
    }
    if (pipeline.redirect) {
      const path = resolve(pipeline.redirect.path);
      try {
        const previous = pipeline.redirect.mode === '>>' ? await readOrEmpty(path) : '';
        await program.fs.writeFile(path, previous + stdin);
      } catch (error) {
        deps.write(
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
      const tokens = lex(line, env);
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
      let status = 0;
      for (const [index, pipeline] of pipelines.entries()) {
        const previous = pipelines[index - 1];
        if (previous?.next === '&&' && status !== 0) break;
        status = await runPipeline(pipeline);
        env['?'] = String(status);
      }
      return status;
    },
  };
}
