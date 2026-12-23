import type { SettingsPageId } from '../../programs/sdk/index.ts';

export type SearchResult =
  | { kind: 'app'; appId: string; title: string }
  | { kind: 'setting'; page: SettingsPageId; title: string }
  | { kind: 'portfolio'; appId: 'projects' | 'about'; path: string; title: string }
  | { kind: 'file'; path: string; title: string };

/** Stable React key: unique across kinds (a project and an experience may share an id). */
export function resultKey(result: SearchResult): string {
  switch (result.kind) {
    case 'app':
      return `app:${result.appId}`;
    case 'setting':
      return `setting:${result.page}`;
    case 'portfolio':
      return `portfolio:${result.appId}:${result.path}`;
    case 'file':
      return `file:${result.path}`;
  }
}

export interface SearchSources {
  apps: ReadonlyArray<{ appId: string; title: string }>;
  files: () => Promise<ReadonlyArray<{ path: string; title: string }>>;
  settings: ReadonlyArray<{ page: SettingsPageId; title: string; keywords: readonly string[] }>;
  /** Projects and experience items; `path` is passed to the app as `args.path`. */
  portfolio?: ReadonlyArray<{
    appId: 'projects' | 'about';
    path: string;
    title: string;
    keywords: readonly string[];
  }>;
}

export const fold = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

/** 2 = prefix of the text or of a word, 1 = substring, 0 = no match. */
function score(query: string, ...texts: readonly string[]): number {
  let best = 0;
  for (const text of texts) {
    const folded = fold(text);
    if (folded.startsWith(query) || folded.split(/\s+/).some((word) => word.startsWith(query)))
      return 2;
    if (folded.includes(query)) best = 1;
  }
  return best;
}

function rank<T extends { title: string }>(
  items: readonly T[],
  scoreOf: (item: T) => number,
  limit: number,
): T[] {
  return items
    .map((item) => ({ item, s: scoreOf(item) }))
    .filter(({ s }) => s > 0)
    .sort((a, b) => b.s - a.s || a.item.title.localeCompare(b.item.title))
    .slice(0, limit)
    .map(({ item }) => item);
}

/** Unified Activities search: apps, settings pages, portfolio, then files. Accent/case-insensitive. */
export async function searchAll(
  query: string,
  sources: SearchSources,
  limit = 8,
): Promise<SearchResult[]> {
  const q = fold(query.trim());
  if (!q) return [];
  const apps = rank(sources.apps, (a) => score(q, a.title), limit).map((a): SearchResult => ({
    kind: 'app',
    appId: a.appId,
    title: a.title,
  }));
  const settings = rank(sources.settings, (s) => score(q, s.title, ...s.keywords), limit).map(
    (s): SearchResult => ({ kind: 'setting', page: s.page, title: s.title }),
  );
  const portfolio = rank(
    sources.portfolio ?? [],
    (p) => score(q, p.title, ...p.keywords),
    limit,
  ).map((p): SearchResult => ({ kind: 'portfolio', appId: p.appId, path: p.path, title: p.title }));
  const files = rank(await sources.files(), (f) => score(q, f.title), limit).map(
    (f): SearchResult => ({ kind: 'file', path: f.path, title: f.title }),
  );
  return [...apps, ...settings, ...portfolio, ...files];
}
