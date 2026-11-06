import type { Command } from '../shell/types.ts';
import { FILE_COMMANDS } from './files.ts';
import { PORTFOLIO_COMMANDS } from './portfolio.ts';
import { SYSTEM_COMMANDS } from './system.ts';
import { TEXT_COMMANDS } from './text.ts';
import { define } from './util.ts';

const base: readonly Command[] = [
  ...FILE_COMMANDS,
  ...TEXT_COMMANDS,
  ...SYSTEM_COMMANDS,
  ...PORTFOLIO_COMMANDS,
];

const help = define('help', (ctx) => {
  ctx.stdout(`${ctx.program.t('terminal.helpTitle')}\n`);
  for (const command of [...COMMANDS].sort((a, b) => a.name.localeCompare(b.name))) {
    ctx.stdout(`  ${command.name.padEnd(10)} ${ctx.program.t(command.summaryKey)}\n`);
  }
  return Promise.resolve(0);
});

const man = define('man', (ctx) => {
  const name = ctx.args[0] ?? '';
  const command = COMMANDS.find((c) => c.name === name);
  if (!command) {
    ctx.stderr(`${ctx.program.t('terminal.noSuchCommand', { name })}\n`);
    return Promise.resolve(16);
  }
  ctx.stdout(`${name.toUpperCase()}(1)\n\n    ${name} — ${ctx.program.t(command.summaryKey)}\n`);
  return Promise.resolve(0);
});

/** Every command of the simulated shell. */
export const COMMANDS: readonly Command[] = [...base, help, man];
