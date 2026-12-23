import { beforeEach, describe, expect, it } from 'vitest';
import { filesManifest } from '../../files/manifest.ts';
import type { ProgramManifest } from '../../sdk/index.ts';
import { launchForTest } from '../../test-context.tsx';
import { createShell, type Shell } from '../shell/executor.ts';
import { COMMANDS } from './index.ts';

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

describe('terminal commands', () => {
  let shell: Shell;
  let out: string;
  let env: Awaited<ReturnType<typeof launchForTest>>;
  // eslint-disable-next-line no-control-regex
  const plain = () => out.replace(/\x1b\[[0-9;]*m/g, '');
  const run = async (line: string) => {
    out = '';
    return shell.run(line);
  };

  beforeEach(async () => {
    env = await launchForTest(stub, 'pt-BR', {}, [filesManifest]);
    out = '';
    shell = createShell({
      program: env.ctx,
      commands: COMMANDS,
      write: (text) => {
        out += text;
      },
      clear: () => undefined,
    });
  });

  it('creates and lists files with accented names', async () => {
    expect(await run('mkdir -p a/b && touch "a/b/Relatório final.md" && ls a/b')).toBe(0);
    expect(plain()).toContain('Relatório final.md');
  });

  it('changes directory and prints it', async () => {
    await run('mkdir Documents');
    await run('cd ~/Documents && pwd');
    expect(plain().trim()).toBe('/home/ana/Documents');
    await run('cd');
    expect(shell.cwd()).toBe('/home/ana');
  });

  it('reports coreutils-style errors', async () => {
    expect(await run('cat nope')).toBe(1);
    expect(plain()).toContain('cat: nope: Arquivo ou diretório inexistente');
    await env.ctx.fs.writeFile('/home/ana/f', 'x');
    expect(await run('cd f')).toBe(1);
    expect(plain()).toContain('cd: f: Não é um diretório');
  });

  it('refuses to remove / or ~ recursively', async () => {
    expect(await run('rm -r /')).toBe(1);
    expect(plain()).toContain("rm: é perigoso operar recursivamente em '/'");
    expect(await run('rm -rf ~')).toBe(1);
    expect(await env.ctx.fs.exists('/home/ana')).toBe(true);
  });

  it('refuses to remove any folder that contains ~ recursively', async () => {
    await env.ctx.fs.writeFile('/home/ana/keep.txt', 'x');
    expect(await run('rm -rf ..')).toBe(1);
    expect(await run('rm -r /home')).toBe(1);
    expect(await run('rm -r ~/..')).toBe(1);
    expect(await env.ctx.fs.exists('/home/ana/keep.txt')).toBe(true);
  });

  it('prints find results relative to / with a ./ prefix', async () => {
    await env.ctx.fs.writeFile('/home/ana/achado.txt', 'x');
    await run('cd / && find -name achado.txt');
    expect(plain()).toBe('./home/ana/achado.txt\n');
  });

  it('pipes text through grep and head', async () => {
    await run('echo oi > x.txt');
    await run('cat x.txt | grep -i OI');
    expect(plain()).toBe('oi\n');
    await env.ctx.fs.writeFile('/home/ana/l.txt', 'um\ndois\ntrês\n');
    await run('cat l.txt | head -n 1');
    expect(plain()).toBe('um\n');
    await run('tail -n 2 l.txt');
    expect(plain()).toBe('dois\ntrês\n');
  });

  it('hides dotfiles unless -a', async () => {
    await run('mkdir .config');
    await run('ls ~');
    expect(plain()).not.toContain('.config');
    await run('ls -la ~');
    expect(plain()).toContain('.config');
    expect(plain()).toMatch(/drwxr-xr-x 1 ana ana/);
  });

  it('opens apps and changes settings', async () => {
    expect(await run('open files')).toBe(0);
    expect(env.kernel.processes.list().some((p) => p.appId === 'files')).toBe(true);
    await run('theme dark');
    expect(env.kernel.settings.get('appearance', 'theme')).toBe('dark');
  });

  it('prints neofetch with Debian', async () => {
    await run('neofetch');
    expect(plain()).toContain('Debian GNU/Linux 13 (trixie)');
    expect(plain()).toContain('ana@debian');
  });

  it('moves, copies and removes', async () => {
    await run('echo 1 > a.txt && cp a.txt b.txt && mv b.txt c.txt && rm a.txt && ls');
    expect(plain()).toContain('c.txt');
    expect(plain()).not.toContain('a.txt');
  });
});
