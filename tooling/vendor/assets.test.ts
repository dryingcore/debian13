import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const repoRoot = fileURLToPath(new URL('../..', import.meta.url));
const assetsRoot = `${repoRoot}packages/ui/assets/`;
const lines = readFileSync(new URL('./assets.manifest', import.meta.url), 'utf8')
  .split('\n')
  .filter((line) => line.trim() !== '' && !line.startsWith('#'))
  .map((line) => line.split(' ') as [string, string, string]);

describe('vendored assets', () => {
  it.each(lines)('%s %s → %s exists and is an SVG', (_source, _upstream, destination) => {
    const path = assetsRoot + destination;
    expect(existsSync(path)).toBe(true);
    expect(readFileSync(path, 'utf8')).toContain('<svg');
  });

  it('credits every upstream source in THIRD_PARTY_NOTICES.md', () => {
    const notices = readFileSync(`${repoRoot}THIRD_PARTY_NOTICES.md`, 'utf8');
    for (const marker of [
      'papirus-icon-theme',
      '20260801',
      'adwaita-icon-theme',
      '51.0',
      'desktop-base',
      '13.0.3',
      'Elise Couper',
      'GPL-3.0',
      'CC-BY-SA-3.0',
    ]) {
      expect(notices).toContain(marker);
    }
  });
});
