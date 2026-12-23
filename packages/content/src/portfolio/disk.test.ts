import { cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { buildBaseDisk } from '../base-disk.ts';
import { parseProfile } from '../profile.ts';
import { loadPortfolio } from './load.ts';
import { PHONE_PATTERN } from './schema.ts';

const contentRoot = fileURLToPath(new URL('../..', import.meta.url));
const uiAssetsRoot = fileURLToPath(new URL('../../../ui/assets', import.meta.url));
const profile = parseProfile(JSON.parse(readFileSync(`${contentRoot}/profile.json`, 'utf8')));
const portfolio = loadPortfolio(contentRoot);
// The real CV is private (absent in CI): "with CV" builds use a copy of the content with a stub PDF.
const withStubCv = (() => {
  const root = mkdtempSync(join(tmpdir(), 'content-'));
  for (const entry of ['profile.json', 'assets', 'desktop', 'portfolio']) {
    cpSync(join(contentRoot, entry), join(root, entry), { recursive: true });
  }
  mkdirSync(join(root, 'private'));
  writeFileSync(join(root, 'private', 'Gabriel_Rocha_CV.pdf'), '%PDF-1.4 stub');
  return root;
})();
const build = (cvAvailable: boolean) =>
  buildBaseDisk({
    profile,
    contentRoot: cvAvailable ? withStubCv : contentRoot,
    uiAssetsRoot,
    now: 1,
    portfolio: { ...portfolio, cvAvailable },
  });
const home = '/home/gabriel';

describe('portfolio files on the base disk', () => {
  it('adds about-me files and one README per project in both languages', () => {
    const { manifest } = build(false);
    expect(manifest.entries[`${home}/Documents/Sobre mim.md`]?.kind).toBe('file');
    expect(manifest.entries[`${home}/Documents/About me.md`]?.kind).toBe('file');
    for (const project of portfolio.locales['pt-BR'].projects) {
      expect(manifest.entries[`${home}/Projects/${project.slug}/README.md`]?.kind).toBe('file');
      expect(manifest.entries[`${home}/Projects/${project.slug}/README.en.md`]?.kind).toBe('file');
    }
    expect(manifest.entries[`${home}/Pictures/avatar.svg`]?.kind).toBe('file');
  });

  it('includes the CV and its desktop link only when the private PDF exists', () => {
    const withCv = build(true).manifest.entries;
    expect(withCv[`${home}/Documents/Gabriel_Rocha_CV.pdf`]?.kind).toBe('file');
    expect(withCv[`${home}/Desktop/Curriculum.desktop`]?.kind).toBe('file');
    const without = build(false).manifest.entries;
    expect(without[`${home}/Documents/Gabriel_Rocha_CV.pdf`]).toBeUndefined();
    expect(without[`${home}/Desktop/Curriculum.desktop`]).toBeUndefined();
  });

  it('never exposes a phone number in generated text or the portfolio module', () => {
    const inline = Object.values(build(true).manifest.entries)
      .map((e) => (e.kind === 'file' && e.source.type === 'inline' ? e.source.text : ''))
      .join('\n');
    expect(PHONE_PATTERN.test(inline)).toBe(false);
    expect(PHONE_PATTERN.test(JSON.stringify(portfolio))).toBe(false);
  });
});
