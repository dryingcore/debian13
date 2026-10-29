import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { buildBaseDisk } from './base-disk.ts';
import { loadPortfolio } from './portfolio/load.ts';
import { parseProfile } from './profile.ts';

const contentRoot = fileURLToPath(new URL('..', import.meta.url));
const uiAssetsRoot = fileURLToPath(new URL('../../ui/assets', import.meta.url));
const profile = parseProfile({
  displayName: 'Ana',
  username: 'ana',
  hostname: 'debian',
  avatar: 'assets/avatar.svg',
  title: { 'pt-BR': 'Engenheira', en: 'Engineer' },
  location: 'Floripa',
  email: 'ana@example.com',
  links: { linkedin: 'https://linkedin.com/in/ana', github: 'https://github.com/ana' },
});

describe('buildBaseDisk', () => {
  const { manifest, files } = buildBaseDisk({
    profile,
    contentRoot,
    uiAssetsRoot,
    now: 5,
    portfolio: loadPortfolio(contentRoot),
  });

  it('creates the XDG home layout and trash directories', () => {
    for (const dir of [
      'Desktop',
      'Documents',
      'Projects',
      'Pictures/Wallpapers',
      'Games',
      '.config',
    ]) {
      expect(manifest.entries[`/home/ana/${dir}`]).toEqual({ kind: 'directory', mtime: 5 });
    }
    expect(manifest.entries['/home/ana/.local/share/Trash/info']?.kind).toBe('directory');
  });

  it('generates /etc files inline', () => {
    expect(manifest.entries['/etc/hostname']).toMatchObject({
      kind: 'file',
      source: { type: 'inline', text: 'debian\n' },
    });
    const osRelease = manifest.entries['/etc/os-release'];
    expect(
      osRelease?.kind === 'file' && osRelease.source.type === 'inline' && osRelease.source.text,
    ).toContain('PRETTY_NAME="Debian GNU/Linux 13 (trixie)"');
  });

  it('serves wallpapers and the avatar by content-hashed url', () => {
    const wallpaper = manifest.entries['/home/ana/Pictures/Wallpapers/ceratopsian-1920x1080.svg'];
    expect(
      wallpaper?.kind === 'file' && wallpaper.source.type === 'url' && wallpaper.source.url,
    ).toMatch(/^\/disk\/[0-9a-f]{8}-ceratopsian-1920x1080\.svg$/);
    expect(manifest.entries['/home/ana/.face']?.kind).toBe('file');
    expect(files.length).toBeGreaterThanOrEqual(5);
    expect(files.every((f) => f.url.startsWith('/disk/'))).toBe(true);
  });

  it('fills the desktop link with the user home', () => {
    const link = manifest.entries['/home/ana/Desktop/Projects.desktop'];
    expect(link?.kind === 'file' && link.source.type === 'inline' && link.source.text).toContain(
      'URL=file:///home/ana/Projects',
    );
  });

  it('has a parent directory for every entry', () => {
    for (const path of Object.keys(manifest.entries)) {
      if (path === '/') continue;
      const parent = path.slice(0, path.lastIndexOf('/')) || '/';
      expect(manifest.entries[parent]?.kind, path).toBe('directory');
    }
  });
});

describe('parseProfile', () => {
  it('rejects invalid usernames', () => {
    expect(() =>
      parseProfile({ displayName: 'A', username: 'Ana', hostname: 'h', avatar: 'a' }),
    ).toThrow();
  });
});
