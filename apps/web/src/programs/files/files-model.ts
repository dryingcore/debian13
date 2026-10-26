import type { Locale } from '@portfolio/i18n';
import { dirname, type Stat } from '@portfolio/kernel';

/** Immutable per-window navigation history. */
export interface Navigation {
  readonly current: string;
  readonly canBack: boolean;
  readonly canForward: boolean;
  go(path: string): Navigation;
  back(): Navigation;
  forward(): Navigation;
  up(): Navigation;
}

function navigation(history: readonly string[], index: number): Navigation {
  const current = history[index] ?? '/';
  return {
    current,
    canBack: index > 0,
    canForward: index < history.length - 1,
    go: (path) =>
      path === current
        ? navigation(history, index)
        : navigation([...history.slice(0, index + 1), path], index + 1),
    back: () => navigation(history, Math.max(0, index - 1)),
    forward: () => navigation(history, Math.min(history.length - 1, index + 1)),
    up() {
      return current === '/' ? this : this.go(dirname(current));
    },
  };
}

export function createNavigation(initial: string): Navigation {
  return navigation([initial], 0);
}

export type SortKey = 'name' | 'size' | 'mtime';

const byName = (a: Stat, b: Stat) =>
  a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' });

/** Folders always first; then by key, with names as tie-breaker. */
export function sortEntries(entries: readonly Stat[], by: SortKey, dir: 'asc' | 'desc'): Stat[] {
  const sign = dir === 'asc' ? 1 : -1;
  const compare = (a: Stat, b: Stat) => {
    if (by === 'name') return byName(a, b);
    const diff = by === 'size' ? a.size - b.size : a.mtime - b.mtime;
    return diff === 0 ? byName(a, b) : diff;
  };
  return [...entries].sort((a, b) => {
    if (a.kind !== b.kind) return a.kind === 'directory' ? -1 : 1;
    return sign * compare(a, b);
  });
}

const UNITS = ['kB', 'MB', 'GB', 'TB'] as const;

/** Decimal (SI) sizes with one decimal place, like GNOME Files. */
export function formatSize(bytes: number, locale: Locale): string {
  if (bytes < 1000) return `${String(bytes)} ${bytes === 1 ? 'byte' : 'bytes'}`;
  let value = bytes / 1000;
  let unit = 0;
  while (value >= 1000 && unit < UNITS.length - 1) {
    value /= 1000;
    unit++;
  }
  const number = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(value);
  return `${number} ${UNITS[unit] ?? 'TB'}`;
}

/** Case- and accent-insensitive "contains" used by the folder filter. */
export function matchesFilter(name: string, filter: string): boolean {
  const fold = (s: string) =>
    s
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .toLowerCase();
  return fold(name).includes(fold(filter.trim()));
}
