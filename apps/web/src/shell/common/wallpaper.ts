import { mimeTypeOf, type FileSystem } from '@portfolio/kernel';
import { wallpaperPath, type FormFactor } from '../../programs/sdk/index.ts';

export { wallpaperPath };

const DEFAULT = 'builtin:ceratopsian';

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
