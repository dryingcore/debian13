import type { Command } from '../shell/types.ts';
import { define } from './util.ts';

const BOOT = Date.now();

export function formatUptime(ms: number): string {
  const minutes = Math.floor(ms / 60_000);
  const hours = Math.floor(minutes / 60);
  return hours > 0
    ? `${String(hours)}:${String(minutes % 60).padStart(2, '0')}`
    : `${String(minutes)} min`;
}

const clear = define('clear', (ctx) => {
  ctx.clear();
  return Promise.resolve(0);
});

const history = define('history', (ctx) => {
  ctx.history.forEach((line, index) => {
    ctx.stdout(`${String(index + 1).padStart(5)}  ${line}\n`);
  });
  return Promise.resolve(0);
});

const whoami = define('whoami', (ctx) => {
  ctx.stdout(`${ctx.program.user.username}\n`);
  return Promise.resolve(0);
});

const hostname = define('hostname', (ctx) => {
  ctx.stdout(`${ctx.program.user.hostname}\n`);
  return Promise.resolve(0);
});

export const KERNEL_RELEASE = '6.12.0-portfolio-amd64';

const uname = define('uname', (ctx) => {
  const all = ctx.args.includes('-a');
  ctx.stdout(
    all
      ? `Linux ${ctx.program.user.hostname} ${KERNEL_RELEASE} #1 SMP PREEMPT_DYNAMIC Debian 6.12 (2026) x86_64 GNU/Linux\n`
      : 'Linux\n',
  );
  return Promise.resolve(0);
});

const date = define('date', (ctx) => {
  ctx.stdout(
    `${new Intl.DateTimeFormat(ctx.program.locale, { dateStyle: 'full', timeStyle: 'long' }).format(new Date())}\n`,
  );
  return Promise.resolve(0);
});

const uptime = define('uptime', (ctx) => {
  const now = new Intl.DateTimeFormat('en-GB', { timeStyle: 'medium' }).format(new Date());
  ctx.stdout(
    ` ${now} up ${formatUptime(Date.now() - BOOT)},  ${ctx.program.t('terminal.uptimeUser')},  load average: 0.08, 0.03, 0.01\n`,
  );
  return Promise.resolve(0);
});

const ps = define('ps', (ctx) => {
  const pid = String(ctx.program.pid);
  ctx.stdout(
    `    PID TTY          TIME CMD\n${pid.padStart(7)} pts/0    00:00:00 bash\n${String(ctx.program.pid + 1).padStart(7)} pts/0    00:00:00 ps\n`,
  );
  return Promise.resolve(0);
});

const kill = define('kill', (ctx) => {
  const target = ctx.args.find((a) => !a.startsWith('-'));
  if (target === String(ctx.program.pid)) {
    ctx.program.window.close();
    return Promise.resolve(0);
  }
  ctx.stderr(`${ctx.program.t('terminal.killDenied', { pid: target ?? '' })}\n`);
  return Promise.resolve(1);
});

const theme = define('theme', async (ctx) => {
  const value = ctx.args[0];
  if (value !== 'light' && value !== 'dark' && value !== 'auto') {
    ctx.stderr(`${ctx.program.t('terminal.themeUsage')}\n`);
    return 2;
  }
  await ctx.program.settings.set('appearance', 'theme', value);
  return 0;
});

const lang = define('lang', async (ctx) => {
  const value = ctx.args[0];
  if (value !== 'pt' && value !== 'en') {
    ctx.stderr(`${ctx.program.t('terminal.langUsage')}\n`);
    return 2;
  }
  await ctx.program.settings.set('region', 'locale', value === 'pt' ? 'pt-BR' : 'en');
  return 0;
});

const vm = define('vm', (ctx) => {
  ctx.stdout(`${ctx.program.t('terminal.vmSoon')}\n`);
  return Promise.resolve(0);
});

const exit = define('exit', (ctx) => {
  ctx.program.window.close();
  return Promise.resolve(0);
});

export const SYSTEM_COMMANDS: readonly Command[] = [
  clear,
  history,
  whoami,
  hostname,
  uname,
  date,
  uptime,
  ps,
  kill,
  theme,
  lang,
  vm,
  exit,
];
