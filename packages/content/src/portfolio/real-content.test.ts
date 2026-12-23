import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, it } from 'vitest';
import { parseProfile } from '../profile.ts';
import { loadPortfolio } from './load.ts';

const root = fileURLToPath(new URL('../..', import.meta.url));

it('loads the real portfolio content in both languages', () => {
  const portfolio = loadPortfolio(root);
  for (const locale of ['pt-BR', 'en'] as const) {
    const content = portfolio.locales[locale];
    expect(content.projects.map((p) => p.slug).sort()).toEqual([
      'cibloir',
      'clinica-pro-vida-tasy',
      'ghzlog',
      'hapolo-tracker',
      'multi-ia-board',
      'pdvs',
      'preenchai',
    ]);
    expect(content.experience.map((e) => e.id)).toEqual([
      'ghzlog',
      'inovabot',
      'cibloir',
      'preenchai',
      'pdvs',
      'decodesoftware',
      'hapolo',
    ]);
    expect(content.skills.length).toBeGreaterThanOrEqual(8);
    expect(content.projects.every((p) => p.links.demo === null && p.links.code === null)).toBe(
      true,
    );
  }
});

it('publishes the public profile', () => {
  const profile = parseProfile(JSON.parse(readFileSync(`${root}/profile.json`, 'utf8')));
  expect(profile.displayName).toBe('Gabriel Antunes Rocha');
  expect(profile.avatar).toMatch(/^assets\/avatar\.(svg|jpg)$/);
  expect(profile.links.github).toBe('https://github.com/dryingcore');
});
