const MIME_BY_EXTENSION: Readonly<Record<string, string>> = {
  md: 'text/markdown',
  txt: 'text/plain',
  json: 'application/json',
  pdf: 'application/pdf',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  gif: 'image/gif',
  svg: 'image/svg+xml',
  wad: 'application/x-doom-wad',
  desktop: 'application/x-desktop',
};

export const DIRECTORY_MIME = 'inode/directory';
export const DEFAULT_MIME = 'application/octet-stream';

export function mimeTypeOf(path: string, kind: 'file' | 'directory'): string {
  if (kind === 'directory') return DIRECTORY_MIME;
  const name = path.slice(path.lastIndexOf('/') + 1);
  const dot = name.lastIndexOf('.');
  if (dot <= 0) return DEFAULT_MIME;
  return MIME_BY_EXTENSION[name.slice(dot + 1).toLowerCase()] ?? DEFAULT_MIME;
}
