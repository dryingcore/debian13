import {
  basename,
  dirname,
  isSameOrDescendant,
  isVfsError,
  join,
  uniqueName,
  type FileSystem,
  type VfsErrorCode,
} from '@portfolio/kernel';
import type { ClipboardState } from '../sdk/index.ts';

export interface OperationResult<K extends string = 'path'> {
  done: string[];
  failed: Array<Record<K, string> & { code: VfsErrorCode }>;
}

const codeOf = (error: unknown): VfsErrorCode => (isVfsError(error) ? error.code : 'EINVAL');

/** Valid single path segment: not empty, no `/`, not `.`/`..`. */
export function isValidName(name: string): boolean {
  const trimmed = name.trim();
  return trimmed !== '' && !trimmed.includes('/') && trimmed !== '.' && trimmed !== '..';
}

/** Copies or moves `clip.paths` into `targetDir`, never overwriting (unique names). Never throws. */
export async function pastePaths(
  fs: FileSystem,
  clip: NonNullable<ClipboardState>,
  targetDir: string,
): Promise<OperationResult> {
  const result: OperationResult = { done: [], failed: [] };
  for (const path of clip.paths) {
    try {
      if (isSameOrDescendant(targetDir, path) && targetDir !== dirname(path)) {
        result.failed.push({ path, code: 'EINVAL' });
        continue;
      }
      if (clip.mode === 'cut' && dirname(path) === targetDir) {
        result.done.push(path);
        continue;
      }
      const destination = join(targetDir, await uniqueName(fs, targetDir, basename(path)));
      if (clip.mode === 'copy') await fs.copy(path, destination);
      else await fs.rename(path, destination);
      result.done.push(destination);
    } catch (error) {
      result.failed.push({ path, code: codeOf(error) });
    }
  }
  return result;
}

/** Writes files dropped from the visitor's computer; a failed write never leaves a partial file. */
export async function importDroppedFiles(
  fs: FileSystem,
  files: readonly File[],
  targetDir: string,
): Promise<OperationResult<'name'>> {
  const result: OperationResult<'name'> = { done: [], failed: [] };
  for (const file of files) {
    const name = file.name.normalize('NFC');
    let destination: string | null = null;
    try {
      destination = join(targetDir, await uniqueName(fs, targetDir, name));
      await fs.writeFile(destination, new Uint8Array(await file.arrayBuffer()), {
        createOnly: true,
      });
      result.done.push(destination);
    } catch (error) {
      if (destination && (await fs.exists(destination).catch(() => false))) {
        await fs.rm(destination).catch(() => undefined);
      }
      result.failed.push({ name, code: codeOf(error) });
    }
  }
  return result;
}
