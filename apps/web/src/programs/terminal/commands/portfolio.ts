import { isVfsError } from '@portfolio/kernel';
import { neofetchLines } from '../neofetch.ts';
import type { Command } from '../shell/types.ts';
import { formatUptime, KERNEL_RELEASE } from './system.ts';
import { define, GREEN, RESET } from './util.ts';

const BOOT = Date.now();

const openCommand = (name: string) =>
  define(
    name,
    async (ctx) => {
      const target = ctx.args[0];
      if (!target) {
        ctx.stderr(`${ctx.program.t('terminal.missingOperand', { cmd: name })}\n`);
        return 1;
      }
      try {
        await ctx.program.launch(target);
        return 0;
      } catch {
        // Not an app id: try it as a path.
      }
      try {
        await ctx.program.openPath(ctx.resolve(target));
        return 0;
      } catch (error) {
        if (!isVfsError(error) || error.code === 'ENOENT' || error.code === 'EINVAL') {
          ctx.stderr(`${ctx.program.t('terminal.openUnknown', { target })}\n`);
          return 1;
        }
        throw error;
      }
    },
    name === 'xdg-open' ? 'terminal.help.xdgOpen' : 'terminal.help.open',
  );

const sleep = (ms: number) =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

const apt = define('apt', async (ctx) => {
  const [sub, pkg] = ctx.args;
  if (sub !== 'install' || pkg !== 'doom') {
    ctx.stdout(`${ctx.program.t('terminal.aptSimulated')}\n`);
    return 1;
  }
  ctx.stdout(`${ctx.program.t('terminal.aptReading')}\n`);
  for (const step of [
    'Get:1 http://deb.debian.org/debian trixie/main amd64 doom [4,196 kB]',
    'Unpacking doom ...',
    'Setting up doom ...',
  ]) {
    await sleep(250);
    if (ctx.signal.aborted) return 130;
    ctx.stdout(`${step}\n`);
  }
  try {
    await ctx.program.launch('doom');
    ctx.stdout(`${GREEN}doom${RESET} ✓\n`);
    return 0;
  } catch {
    ctx.stdout(`${ctx.program.t('terminal.aptInstallDoomSoon')}\n`);
    return 0;
  }
});

const neofetch = define('neofetch', (ctx) => {
  const nav =
    typeof navigator === 'undefined'
      ? undefined
      : (navigator as Navigator & { deviceMemory?: number });
  const lines = neofetchLines({
    ctx: ctx.program,
    uptime: formatUptime(Date.now() - BOOT),
    kernel: KERNEL_RELEASE,
    userAgent: nav?.userAgent ?? '',
    cores: nav?.hardwareConcurrency ?? 4,
    memoryGb: nav?.deviceMemory,
    theme: `Adwaita (${ctx.program.settings.get('appearance', 'theme')})`,
  });
  ctx.stdout(`${lines.join('\n')}\n`);
  return Promise.resolve(0);
});

export const PORTFOLIO_COMMANDS: readonly Command[] = [
  openCommand('open'),
  openCommand('xdg-open'),
  apt,
  neofetch,
];
