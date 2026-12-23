import { describe, expect, it } from 'vitest';
import { resultKey, searchAll, type SearchSources } from './search.ts';

const sources: SearchSources = {
  apps: [
    { appId: 'files', title: 'Arquivos' },
    { appId: 'settings', title: 'Configurações' },
  ],
  files: () =>
    Promise.resolve([
      { path: '/home/ana/Desktop', title: 'Área de Trabalho' },
      { path: '/home/ana/config.txt', title: 'config.txt' },
      { path: '/home/ana/Documents/minha area.md', title: 'minha area.md' },
    ]),
  settings: [
    { page: 'appearance', title: 'Aparência', keywords: ['tema', 'escuro', 'papel de parede'] },
  ],
  portfolio: [
    { appId: 'projects', path: 'cibloir', title: 'Cibloir', keywords: ['BullMQ', 'Hono'] },
  ],
};

describe('searchAll', () => {
  it('ignores accents and case, ranking prefixes first', async () => {
    const results = await searchAll('area', sources);
    expect(results.map((r) => r.title)).toEqual(['Área de Trabalho', 'minha area.md']);
  });

  it('lists apps before settings before files', async () => {
    const results = await searchAll('conf', sources);
    expect(results.map((r) => r.kind)).toEqual(['app', 'file']);
    expect(results[0]).toEqual({ kind: 'app', appId: 'settings', title: 'Configurações' });
  });

  it('matches settings keywords', async () => {
    expect(await searchAll('escuro', sources)).toEqual([
      { kind: 'setting', page: 'appearance', title: 'Aparência' },
    ]);
  });

  it('finds portfolio items by title or keyword, after apps and before files', async () => {
    expect(await searchAll('cibloir', sources)).toEqual([
      { kind: 'portfolio', appId: 'projects', path: 'cibloir', title: 'Cibloir' },
    ]);
    expect((await searchAll('bullmq', sources))[0]?.kind).toBe('portfolio');
  });

  it('returns nothing for blank queries and respects the per-kind limit', async () => {
    expect(await searchAll('  ', sources)).toEqual([]);
    expect(await searchAll('a', sources, 1)).toHaveLength(3);
  });
});

it('gives a project and an experience with the same id different keys', () => {
  const project = {
    kind: 'portfolio',
    appId: 'projects',
    path: 'ghzlog',
    title: 'GHZLog',
  } as const;
  const job = { kind: 'portfolio', appId: 'about', path: 'ghzlog', title: 'GHZLog · CTO' } as const;
  expect(resultKey(project)).not.toBe(resultKey(job));
  expect(resultKey({ kind: 'file', path: '/a', title: 'a' })).not.toBe(
    resultKey({ kind: 'app', appId: '/a', title: 'a' }),
  );
});
