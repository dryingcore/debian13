import { beforeEach, describe, expect, it } from 'vitest';
import type { ProgramManifest } from '../../sdk/index.ts';
import { launchForTest } from '../../test-context.tsx';
import { createShell, type Shell } from './executor.ts';
import type { Command } from './types.ts';

const stub: ProgramManifest = {
  id: 'terminal',
  nameKey: 'apps.terminal.name',
  icon: 'org.gnome.Console',
  category: 'system',
  mimeTypes: [],
  singleInstance: false,
  pinnedByDefault: false,
  defaultWindow: { width: 1, height: 1, minWidth: 1, minHeight: 1 },
  load: () => Promise.resolve({ default: () => null }),
};

const commands: Command[] = [
  {
    name: 'echo',
    summaryKey: 'apps.terminal.name',
    run: (c) => {
      c.stdout(`${c.args.join(' ')}\n`);
      return Promise.resolve(0);
    },
  },
  {
    name: 'upper',
    summaryKey: 'apps.terminal.name',
    run: (c) => {
      c.stdout(c.stdin.toUpperCase());
      return Promise.resolve(0);
    },
  },
  { name: 'false', summaryKey: 'apps.terminal.name', run: () => Promise.resolve(1) },
  {
    name: 'cat',
    summaryKey: 'apps.terminal.name',
    run: async (c) => {
      c.stdout(await c.program.fs.readText(c.args[0] ?? ''));
      return 0;
    },
  },
];

describe('shell executor', () => {
  let shell: Shell;
  let output: string;
  let fs: Awaited<ReturnType<typeof launchForTest>>['ctx']['fs'];

  beforeEach(async () => {
    const { ctx } = await launchForTest(stub);
    fs = ctx.fs;
    output = '';
    shell = createShell({
      program: ctx,
      commands,
      write: (text) => {
        output += text;
      },
      clear: () => undefined,
    });
  });

  it('pipes stdout into the next stdin', async () => {
    expect(await shell.run('echo oi | upper')).toBe(0);
    expect(output).toBe('OI\n');
  });

  it('redirects with > and >>', async () => {
    await shell.run('echo a > x.txt');
    await shell.run('echo b >> x.txt');
    expect(await fs.readText('/home/ana/x.txt')).toBe('a\nb\n');
    expect(output).toBe('');
  });

  it('stops && chains after a failure but continues after ;', async () => {
    await shell.run('false && echo no');
    await shell.run('false; echo yes');
    expect(output).toBe('yes\n');
    await shell.run('echo $?');
    expect(output).toBe('yes\n0\n');
  });

  it('reports unknown commands and simulated programs with exit 127', async () => {
    expect(await shell.run('nope')).toBe(127);
    expect(output).toContain('nope: comando não encontrado');
    output = '';
    expect(await shell.run('python3 -c 1')).toBe(127);
    expect(output).toContain('vm');
    await shell.run('echo $?');
    expect(output).toContain('127');
  });

  it('prints syntax errors instead of throwing', async () => {
    expect(await shell.run('echo "oi')).toBe(2);
    expect(output).toContain('aspas');
    expect(await shell.run('| ls')).toBe(2);
  });

  it('keeps a history of non-empty lines', async () => {
    await shell.run('echo 1');
    await shell.run('   ');
    await shell.run('echo 2');
    expect(shell.history()).toEqual(['echo 1', 'echo 2']);
    expect(shell.cwd()).toBe('/home/ana');
  });
});
