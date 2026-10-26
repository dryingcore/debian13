import { VfsError } from './errors.ts';

/** Absolute POSIX path, NFC, without `.`/`..`/empty segments or trailing slash. */
export function normalize(path: string): string {
  if (!path.startsWith('/')) throw new VfsError('EINVAL', path);
  const segments: string[] = [];
  for (const segment of path.normalize('NFC').split('/')) {
    if (segment === '' || segment === '.') continue;
    if (segment === '..') segments.pop();
    else segments.push(segment);
  }
  return `/${segments.join('/')}`;
}

export function join(...parts: string[]): string {
  return normalize(parts.join('/'));
}

export function dirname(path: string): string {
  const normalized = normalize(path);
  const index = normalized.lastIndexOf('/');
  return index <= 0 ? '/' : normalized.slice(0, index);
}

export function basename(path: string): string {
  const normalized = normalize(path);
  return normalized.slice(normalized.lastIndexOf('/') + 1);
}

/** Extension including the dot; hidden files without another dot have none. */
export function extname(path: string): string {
  const name = basename(path);
  const dot = name.lastIndexOf('.');
  return dot <= 0 ? '' : name.slice(dot);
}

export function isSameOrDescendant(path: string, ancestor: string): boolean {
  const p = normalize(path);
  const a = normalize(ancestor);
  return a === '/' || p === a || p.startsWith(`${a}/`);
}

/** Resolves shell-style input (`~`, relative, absolute) against a working directory. */
export function resolvePath(cwd: string, input: string, home: string): string {
  if (input === '~') return normalize(home);
  if (input.startsWith('~/')) return join(home, input.slice(2));
  if (input.startsWith('/')) return normalize(input);
  return join(cwd, input);
}
