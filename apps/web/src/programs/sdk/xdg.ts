import type { Translator } from '@portfolio/i18n';

const XDG_DIRS = ['Desktop', 'Documents', 'Projects', 'Pictures', 'Games'] as const;
export type XdgDir = (typeof XDG_DIRS)[number];

export const TRASH_FILES_DIR = '.local/share/Trash/files';

/** Well-known folder of `path` inside `home`, if any (`Home` and `Trash` included). */
export function xdgKind(path: string, home: string): XdgDir | 'Home' | 'Trash' | null {
  if (path === home) return 'Home';
  if (path === `${home}/${TRASH_FILES_DIR}`) return 'Trash';
  const name = path.slice(home.length + 1);
  return path.startsWith(`${home}/`) && (XDG_DIRS as readonly string[]).includes(name)
    ? (name as XdgDir)
    : null;
}

/** Localized name for XDG folders ("Área de Trabalho"); real basename for everything else. */
export function xdgDisplayName(path: string, home: string, t: Translator): string {
  const kind = xdgKind(path, home);
  if (kind) return t(`xdg.${kind}`);
  if (path === '/') return '/';
  return path.slice(path.lastIndexOf('/') + 1);
}
