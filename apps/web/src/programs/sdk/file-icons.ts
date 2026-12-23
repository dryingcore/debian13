import type { Stat } from '@portfolio/kernel';
import type { IconName } from '@portfolio/ui';
import { xdgKind } from './xdg.ts';

const FOLDER_ICONS: Readonly<Record<string, IconName>> = {
  Home: 'user-home',
  Trash: 'user-trash',
  Desktop: 'user-desktop',
  Documents: 'folder-documents',
  Projects: 'folder-projects',
  Pictures: 'folder-pictures',
  Games: 'folder-games',
};

/** Full-color icon for a file or folder (XDG folders get their special icon). */
export function iconForStat(stat: Pick<Stat, 'path' | 'kind' | 'mime'>, home: string): IconName {
  if (stat.kind === 'directory') return FOLDER_ICONS[xdgKind(stat.path, home) ?? ''] ?? 'folder';
  if (stat.mime === 'text/markdown') return 'text-markdown';
  if (stat.mime === 'application/pdf') return 'application-pdf';
  if (stat.mime === 'application/x-desktop' || stat.mime === 'application/x-doom-wad') {
    return 'application-x-executable';
  }
  if (stat.mime.startsWith('image/')) return 'image-x-generic';
  if (stat.mime.startsWith('text/') || stat.mime === 'application/json') return 'text-x-generic';
  return 'unknown';
}
