import type { FileSystem } from './overlay-fs.ts';
import { join } from './paths.ts';

function splitName(name: string): { stem: string; ext: string } {
  const dot = name.lastIndexOf('.');
  if (dot <= 0) return { stem: name, ext: '' };
  return { stem: name.slice(0, dot), ext: name.slice(dot) };
}

/** `name`, or `stem (n).ext` with the lowest n ≥ 2 that does not exist in `dir`. */
export async function uniqueName(fs: FileSystem, dir: string, name: string): Promise<string> {
  if (!(await fs.exists(join(dir, name)))) return name;
  const { stem, ext } = splitName(name);
  const numbered = /^(.*) \((\d+)\)$/.exec(stem);
  const root = numbered?.[1] ?? stem;
  for (let n = 2; ; n++) {
    const candidate = `${root} (${String(n)})${ext}`;
    if (!(await fs.exists(join(dir, candidate)))) return candidate;
  }
}
