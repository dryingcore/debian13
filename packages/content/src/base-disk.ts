import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { basename, join } from 'node:path';
import type { BaseDiskEntry, BaseDiskManifest } from '@portfolio/kernel';
import type { Profile } from './profile.ts';

export interface BaseDiskInput {
  profile: Profile;
  /** packages/content */
  contentRoot: string;
  /** packages/ui/assets */
  uiAssetsRoot: string;
  /** mtime stamped on every entry. */
  now: number;
}

export interface BaseDisk {
  manifest: BaseDiskManifest;
  /** Static files to serve/emit at `url`. */
  files: Array<{ url: string; sourcePath: string }>;
}

const HOME_DIRS = [
  'Desktop',
  'Documents',
  'Projects',
  'Pictures',
  'Pictures/Wallpapers',
  'Games',
  '.config',
  '.local',
  '.local/share',
  '.local/share/Trash',
  '.local/share/Trash/files',
  '.local/share/Trash/info',
];

const osRelease = `PRETTY_NAME="Debian GNU/Linux 13 (trixie)"
NAME="Debian GNU/Linux"
VERSION_ID="13"
VERSION="13 (trixie)"
VERSION_CODENAME=trixie
ID=debian
HOME_URL="https://www.debian.org/"
SUPPORT_URL="https://www.debian.org/support"
BUG_REPORT_URL="https://bugs.debian.org/"
`;

function hashUrl(sourcePath: string): string {
  const hash = createHash('sha256').update(readFileSync(sourcePath)).digest('hex').slice(0, 8);
  return `/disk/${hash}-${basename(sourcePath)}`;
}

/** Builds the read-only disk the VFS mounts as its base layer. */
export function buildBaseDisk(input: BaseDiskInput): BaseDisk {
  const { profile, now } = input;
  const home = `/home/${profile.username}`;
  const entries: Record<string, BaseDiskEntry> = {};
  const files: BaseDisk['files'] = [];

  const dir = (path: string) => {
    entries[path] = { kind: 'directory', mtime: now };
  };
  const inline = (path: string, text: string) => {
    entries[path] = {
      kind: 'file',
      mtime: now,
      size: new TextEncoder().encode(text).length,
      source: { type: 'inline', text },
    };
  };
  const served = (path: string, sourcePath: string) => {
    const url = hashUrl(sourcePath);
    files.push({ url, sourcePath });
    entries[path] = {
      kind: 'file',
      mtime: now,
      size: readFileSync(sourcePath).length,
      source: { type: 'url', url },
    };
  };

  for (const path of ['/', '/etc', '/home', home]) dir(path);
  for (const path of HOME_DIRS) dir(`${home}/${path}`);

  inline('/etc/hostname', `${profile.hostname}\n`);
  inline('/etc/os-release', osRelease);
  served(`${home}/.face`, join(input.contentRoot, profile.avatar));

  const wallpapers = join(input.uiAssetsRoot, 'wallpapers');
  for (const name of readdirSync(wallpapers).sort()) {
    served(`${home}/Pictures/Wallpapers/${name}`, join(wallpapers, name));
  }

  const desktop = join(input.contentRoot, 'desktop');
  for (const name of readdirSync(desktop).sort()) {
    const text = readFileSync(join(desktop, name), 'utf8').replaceAll('{home}', home);
    inline(`${home}/Desktop/${name}`, text);
  }

  return { manifest: { version: String(now), entries }, files };
}
