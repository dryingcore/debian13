import type { ProgramContext } from '../sdk/index.ts';
import { portfolioFor } from '../sdk/index.ts';

/** The Debian swirl as printed by neofetch. */
export const DEBIAN_LOGO = [
  '       _,met$$$$$gg.',
  '    ,g$$$$$$$$$$$$$$$P.',
  '  ,g$$P"     """Y$$.".',
  " ,$$P'              `$$$.",
  "',$$P       ,ggs.     `$$b:",
  "`d$$'     ,$P\"'   .    $$$",
  " $$P      d$'     ,    $$P",
  " $$:      $$.   -    ,d$$'",
  " $$;      Y$b._   _,d$P'",
  ' Y$$.    `.`"Y$$$$P"\'',
  ' `$$b      "-.__',
  '  `Y$$',
  '   `Y$$.',
  '     `$$b.',
  '       `Y$$b.',
  '          `"Y$b._',
  '              `"""',
];

const browser = (ua: string) =>
  /Edg\//.test(ua)
    ? 'Edge'
    : /Firefox\//.test(ua)
      ? 'Firefox'
      : /Chrome\//.test(ua)
        ? 'Chrome'
        : /Safari\//.test(ua)
          ? 'Safari'
          : 'Browser';

export interface NeofetchInput {
  ctx: ProgramContext;
  uptime: string;
  kernel: string;
  userAgent: string;
  cores: number;
  memoryGb: number | undefined;
  theme: string;
}

/** Lines of the `neofetch` screen: coloured logo on the left, system facts on the right. */
export function neofetchLines(input: NeofetchInput): string[] {
  const { ctx } = input;
  const { profile } = portfolioFor(ctx);
  const user = `${ctx.user.username}@${ctx.user.hostname}`;
  const red = (s: string) => `\x1b[1;31m${s}\x1b[0m`;
  const key = (k: string, v: string) => `${red(k)}: ${v}`;
  const info = [
    red(user),
    '-'.repeat(user.length),
    key('OS', 'Debian GNU/Linux 13 (trixie) x86_64'),
    key('Host', input.userAgent ? browser(input.userAgent) : 'Browser'),
    key('Kernel', input.kernel),
    key('Uptime', input.uptime),
    key('Shell', 'bash 5.2.37'),
    key('DE', 'GNOME 48'),
    key('Theme', input.theme),
    key('Terminal', 'gnome-terminal'),
    key('CPU', `${String(input.cores)} cores`),
    key('Memory', input.memoryGb ? `${String(input.memoryGb)} GiB` : '—'),
    '',
    key(ctx.locale === 'pt-BR' ? 'Dono' : 'Owner', profile.displayName),
    key(ctx.locale === 'pt-BR' ? 'Cargo' : 'Role', profile.title),
    key('GitHub', profile.links.github),
    key('LinkedIn', profile.links.linkedin),
  ];
  const width = Math.max(...DEBIAN_LOGO.map((l) => l.length)) + 3;
  return Array.from({ length: Math.max(DEBIAN_LOGO.length, info.length) }, (_, i) => {
    const logo = DEBIAN_LOGO[i] ?? '';
    return `${red(logo.padEnd(width))}${info[i] ?? ''}`;
  });
}
