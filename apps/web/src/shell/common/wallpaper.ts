import { mimeTypeOf, type FileSystem } from '@portfolio/kernel';
import type { FormFactor } from '../../programs/sdk/index.ts';

const BUILTIN = ['ceratopsian', 'emerald', 'homeworld'] as const;
export type BuiltinWallpaper = (typeof BUILTIN)[number];
export const BUILTIN_WALLPAPERS: readonly BuiltinWallpaper[] = BUILTIN;

const DEFAULT = 'builtin:ceratopsian';

/** VFS path of a wallpaper setting value (`builtin:<id>` or an absolute path). */
export function wallpaperPath(value: string, formFactor: FormFactor, home: string): string {
  if (value.startsWith('/')) return value;
  const id = value.startsWith('builtin:') ? value.slice('builtin:'.length) : '';
  const builtin = (BUILTIN as readonly string[]).includes(id) ? id : 'ceratopsian';
  const size = builtin === 'ceratopsian' && formFactor === 'mobile' ? '1080x2160' : '1920x1080';
  return `${home}/Pictures/Wallpapers/${builtin}-${size}.svg`;
}

/**
 * Reads the wallpaper from the VFS and returns an object URL (the caller revokes it).
 * Missing or unreadable files fall back to the Debian 13 default.
 */
export async function resolveWallpaper(
  value: string,
  formFactor: FormFactor,
  fs: FileSystem,
  home: string,
  createUrl: (blob: Blob) => string = (blob) => URL.createObjectURL(blob),
): Promise<{ url: string; path: string }> {
  for (const candidate of [value, DEFAULT]) {
    const path = wallpaperPath(candidate, formFactor, home);
    try {
      const bytes = await fs.readFile(path);
      const blob = new Blob([bytes.slice()], { type: mimeTypeOf(path, 'file') });
      return { url: createUrl(blob), path };
    } catch {
      // try the default next
    }
  }
  return { url: '', path: '' };
}
