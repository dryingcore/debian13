import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { basename, extname, join } from 'node:path';
import type { BaseDiskEntry, BaseDiskManifest } from '@portfolio/kernel';
import type { Portfolio, Project } from './portfolio/schema.ts';
import { CV_FILE } from './portfolio/schema.ts';
import type { Profile } from './profile.ts';

export interface BaseDiskInput {
  profile: Profile;
  /** packages/content */
  contentRoot: string;
  /** packages/ui/assets */
  uiAssetsRoot: string;
  /** mtime stamped on every entry. */
  now: number;
  portfolio: Portfolio;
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

function aboutFile(profile: Profile, portfolio: Portfolio, locale: 'pt-BR' | 'en'): string {
  const { about } = portfolio.locales[locale];
  return `# ${profile.displayName}\n\n**${profile.title[locale]}** — ${profile.location}\n\n> ${about.headline}\n\n${about.markdown}\n`;
}

function projectReadme(project: Project, stackLabel: string): string {
  return `# ${project.title}\n\n_${project.tagline}_\n\n**${stackLabel}:** ${project.stack.join(', ')}\n\n${project.markdown}\n`;
}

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
  served(
    `${home}/Pictures/avatar${extname(profile.avatar)}`,
    join(input.contentRoot, profile.avatar),
  );

  const { portfolio } = input;
  inline(`${home}/Documents/Sobre mim.md`, aboutFile(profile, portfolio, 'pt-BR'));
  inline(`${home}/Documents/About me.md`, aboutFile(profile, portfolio, 'en'));
  const english = new Map(portfolio.locales.en.projects.map((p) => [p.slug, p]));
  for (const project of portfolio.locales['pt-BR'].projects) {
    dir(`${home}/Projects/${project.slug}`);
    inline(`${home}/Projects/${project.slug}/README.md`, projectReadme(project, 'Stack'));
    const en = english.get(project.slug);
    if (en) inline(`${home}/Projects/${project.slug}/README.en.md`, projectReadme(en, 'Stack'));
  }
  if (portfolio.cvAvailable)
    served(`${home}/Documents/Gabriel_Rocha_CV.pdf`, join(input.contentRoot, CV_FILE));

  const wallpapers = join(input.uiAssetsRoot, 'wallpapers');
  for (const name of readdirSync(wallpapers).sort()) {
    served(`${home}/Pictures/Wallpapers/${name}`, join(wallpapers, name));
  }

  const desktop = join(input.contentRoot, 'desktop');
  for (const name of readdirSync(desktop).sort()) {
    // The CV link only makes sense when the private PDF is present.
    if (name === 'Curriculum.desktop' && !portfolio.cvAvailable) continue;
    const text = readFileSync(join(desktop, name), 'utf8').replaceAll('{home}', home);
    inline(`${home}/Desktop/${name}`, text);
  }

  return { manifest: { version: String(now), entries }, files };
}
