import type { FormFactor } from './types.ts';

export const BUILTIN_WALLPAPERS = ['ceratopsian', 'emerald', 'homeworld'] as const;
export type BuiltinWallpaper = (typeof BUILTIN_WALLPAPERS)[number];

/** VFS path of a wallpaper setting value (`builtin:<id>` or an absolute path). */
export function wallpaperPath(value: string, formFactor: FormFactor, home: string): string {
  if (value.startsWith('/')) return value;
  const id = value.startsWith('builtin:') ? value.slice('builtin:'.length) : '';
  const builtin = (BUILTIN_WALLPAPERS as readonly string[]).includes(id) ? id : 'ceratopsian';
  const size = builtin === 'ceratopsian' && formFactor === 'mobile' ? '1080x2160' : '1920x1080';
  return `${home}/Pictures/Wallpapers/${builtin}-${size}.svg`;
}
