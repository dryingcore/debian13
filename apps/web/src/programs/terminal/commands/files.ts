import { basename, join, type Stat, isSameOrDescendant } from '@portfolio/kernel';
import type { Command, CommandContext } from '../shell/types.ts';
import { BLUE, define, fail, lines, parseArgs, readInputs, RESET } from './util.ts';

const colour = (stat: Stat) =>
  stat.kind === 'directory' ? `${BLUE}${stat.name}${RESET}` : stat.name;

function longLine(stat: Stat, user: string): string {
  const mode = stat.kind === 'directory' ? 'drwxr-xr-x' : '-rw-r--r--';
  const date = new Date(stat.mtime).toISOString().slice(0, 16).replace('T', ' ');
  return `${mode} 1 ${user} ${user} ${String(stat.size).padStart(6)} ${date} ${colour(stat)}`;
}

const ls = define('ls', async (ctx) => {
  const { flags, operands } = parseArgs(ctx.args);
  const targets = operands.length > 0 ? operands : ['.'];
  let status = 0;
  for (const target of targets) {
    const path = ctx.resolve(target);
    try {
      const stat = await ctx.program.fs.stat(path);
      const entries = stat.kind === 'directory' ? await ctx.program.fs.readdir(path) : [stat];
      const visible = flags.has('a') ? entries : entries.filter((e) => !e.name.startsWith('.'));
      if (targets.length > 1) ctx.stdout(`${target}:\n`);
      if (flags.has('l')) {
        for (const entry of visible) ctx.stdout(`${longLine(entry, ctx.program.user.username)}\n`);
      } else if (visible.length > 0) {
        ctx.stdout(`${visible.map(colour).join('  ')}\n`);
      }
    } catch (error) {
      status = fail(ctx, 'ls', target, error);
    }
  }
  return status;
});

const cd = define('cd', async (ctx) => {
  const target = ctx.args[0] ?? '~';
  const path = ctx.resolve(target);
  try {
    const stat = await ctx.program.fs.stat(path);
    if (stat.kind !== 'directory') {
      ctx.stderr(`cd: ${target}: ${ctx.program.t('terminal.errors.ENOTDIR')}\n`);
      return 1;
    }
    ctx.setCwd(path);
    return 0;
  } catch (error) {
    return fail(ctx, 'cd', target, error);
  }
});

const pwd = define('pwd', (ctx) => {
  ctx.stdout(`${ctx.cwd}\n`);
  return Promise.resolve(0);
});

const catLike = (name: string) =>
  define(name, async (ctx) => {
    const text = await readInputs(ctx, name, ctx.args);
    if (text === null) return 1;
    ctx.stdout(text);
    return 0;
  });

const slice = (name: 'head' | 'tail') =>
  define(name, async (ctx) => {
    const { values, operands } = parseArgs(ctx.args, ['n']);
    const count = Number(values['n'] ?? 10);
    const text = await readInputs(ctx, name, operands);
    if (text === null) return 1;
    const all = lines(text);
    const picked =
      name === 'head' ? all.slice(0, count) : all.slice(Math.max(0, all.length - count));
    if (picked.length > 0 && text !== '') ctx.stdout(`${picked.join('\n')}\n`);
    return 0;
  });

const touch = define('touch', async (ctx) => {
  if (ctx.args.length === 0) {
    ctx.stderr(`${ctx.program.t('terminal.missingOperand', { cmd: 'touch' })}\n`);
    return 1;
  }
  for (const file of ctx.args) {
    const path = ctx.resolve(file);
    try {
      if (!(await ctx.program.fs.exists(path))) await ctx.program.fs.writeFile(path, '');
    } catch (error) {
      return fail(ctx, 'touch', file, error);
    }
  }
  return 0;
});

const mkdir = define('mkdir', async (ctx) => {
  const { flags, operands } = parseArgs(ctx.args);
  if (operands.length === 0) {
    ctx.stderr(`${ctx.program.t('terminal.missingOperand', { cmd: 'mkdir' })}\n`);
    return 1;
  }
  for (const dir of operands) {
    try {
      await ctx.program.fs.mkdir(ctx.resolve(dir), { recursive: flags.has('p') });
    } catch (error) {
      return fail(ctx, 'mkdir', dir, error);
    }
  }
  return 0;
});

const rm = define('rm', async (ctx) => {
  const { flags, operands } = parseArgs(ctx.args);
  const recursive = flags.has('r') || flags.has('R');
  for (const target of operands) {
    const path = ctx.resolve(target);
    // Refuses / and any folder holding the visitor's home (~, ~/.., /home…).
    if (recursive && isSameOrDescendant(ctx.program.home, path)) {
      ctx.stderr(`${ctx.program.t('terminal.dangerousRm', { path: target })}\n`);
      return 1;
    }
    try {
      const stat = await ctx.program.fs.stat(path);
      if (stat.kind === 'directory' && !recursive) {
        ctx.stderr(`${ctx.program.t('terminal.isDirectoryRm', { path: target })}\n`);
        return 1;
      }
      await ctx.program.fs.rm(path, { recursive });
    } catch (error) {
      if (flags.has('f')) continue;
      return fail(ctx, 'rm', target, error);
    }
  }
  return 0;
});

/** Destination path: inside `dest` when it is an existing directory. */
async function destination(ctx: CommandContext, source: string, dest: string): Promise<string> {
  const target = ctx.resolve(dest);
  const isDir = await ctx.program.fs.stat(target).then(
    (s) => s.kind === 'directory',
    () => false,
  );
  return isDir ? join(target, basename(source)) : target;
}

const mv = define('mv', async (ctx) => {
  const [source, dest] = ctx.args;
  if (!source || !dest) {
    ctx.stderr(`${ctx.program.t('terminal.missingOperand', { cmd: 'mv' })}\n`);
    return 1;
  }
  try {
    await ctx.program.fs.rename(ctx.resolve(source), await destination(ctx, source, dest));
    return 0;
  } catch (error) {
    return fail(ctx, 'mv', source, error);
  }
});

const cp = define('cp', async (ctx) => {
  const { flags, operands } = parseArgs(ctx.args);
  const [source, dest] = operands;
  if (!source || !dest) {
    ctx.stderr(`${ctx.program.t('terminal.missingOperand', { cmd: 'cp' })}\n`);
    return 1;
  }
  try {
    const from = ctx.resolve(source);
    const stat = await ctx.program.fs.stat(from);
    if (stat.kind === 'directory' && !flags.has('r') && !flags.has('R')) {
      ctx.stderr(`cp: -r not specified; omitting directory '${source}'\n`);
      return 1;
    }
    await ctx.program.fs.copy(from, await destination(ctx, source, dest));
    return 0;
  } catch (error) {
    return fail(ctx, 'cp', source, error);
  }
});

const tree = define('tree', async (ctx) => {
  const root = ctx.resolve(ctx.args[0] ?? '.');
  let dirs = 0;
  let files = 0;
  const walk = async (path: string, prefix: string) => {
    const entries = (await ctx.program.fs.readdir(path)).filter((e) => !e.name.startsWith('.'));
    for (const [index, entry] of entries.entries()) {
      const last = index === entries.length - 1;
      ctx.stdout(`${prefix}${last ? '└── ' : '├── '}${colour(entry)}\n`);
      if (entry.kind === 'directory') {
        dirs++;
        await walk(entry.path, `${prefix}${last ? '    ' : '│   '}`);
      } else files++;
    }
  };
  try {
    ctx.stdout(`${BLUE}${ctx.args[0] ?? '.'}${RESET}\n`);
    await walk(root, '');
    ctx.stdout(`\n${String(dirs)} directories, ${String(files)} files\n`);
    return 0;
  } catch (error) {
    return fail(ctx, 'tree', ctx.args[0] ?? '.', error);
  }
});

const toRegExp = (glob: string) =>
  new RegExp(
    `^${glob
      .replace(/[.+^${}()|[\]\\]/g, '\\$&')
      .replace(/\*/g, '.*')
      .replace(/\?/g, '.')}$`,
    'i',
  );

const find = define('find', async (ctx) => {
  const start = ctx.args[0] && !ctx.args[0].startsWith('-') ? ctx.args[0] : '.';
  const nameIndex = ctx.args.indexOf('-name');
  const pattern = nameIndex >= 0 ? toRegExp(ctx.args[nameIndex + 1] ?? '*') : null;
  const root = ctx.resolve(start);
  const display = (path: string) =>
    start === '.' ? `.${ctx.cwd === '/' ? path : path.slice(ctx.cwd.length)}` : path;
  const walk = async (path: string) => {
    for (const entry of await ctx.program.fs.readdir(path)) {
      if (!pattern || pattern.test(entry.name)) ctx.stdout(`${display(entry.path)}\n`);
      if (entry.kind === 'directory') await walk(entry.path);
    }
  };
  try {
    if (!pattern) ctx.stdout(`${start}\n`);
    await walk(root);
    return 0;
  } catch (error) {
    return fail(ctx, 'find', start, error);
  }
});

export const FILE_COMMANDS: readonly Command[] = [
  ls,
  cd,
  pwd,
  catLike('cat'),
  catLike('less'),
  slice('head'),
  slice('tail'),
  touch,
  mkdir,
  rm,
  mv,
  cp,
  tree,
  find,
];
