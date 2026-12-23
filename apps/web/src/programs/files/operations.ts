import {
  basename,
  dirname,
  isSameOrDescendant,
  isVfsError,
  join,
  uniqueName,
  type FileSystem,
  type Trash,
  type VfsErrorCode,
} from '@portfolio/kernel';
import type { ClipboardState } from '../sdk/index.ts';

/** Extra detail when the error code alone would be vague. */
export type FailureReason = 'into-itself';

export interface OperationResult<K extends string = 'path'> {
  done: string[];
  failed: Array<Record<K, string> & { code: VfsErrorCode; reason?: FailureReason }>;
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
        result.failed.push({ path, code: 'EINVAL', reason: 'into-itself' });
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

const MAX_NAME_ATTEMPTS = 50;

/**
 * Writes files dropped from the visitor's computer. Bytes are read first, then a free name is
 * claimed with an atomic create-only write (retrying on EEXIST when another import wins the
 * name). A single write either fully lands or does not, so nothing is ever cleaned up here —
 * cleaning up could delete a file a concurrent import just created.
 */
export async function importDroppedFiles(
  fs: FileSystem,
  files: readonly File[],
  targetDir: string,
): Promise<OperationResult<'name'>> {
  const result: OperationResult<'name'> = { done: [], failed: [] };
  for (const file of files) {
    const name = file.name.normalize('NFC');
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      for (let attempt = 0; ; attempt++) {
        const destination = join(targetDir, await uniqueName(fs, targetDir, name));
        try {
          await fs.writeFile(destination, bytes, { createOnly: true });
          result.done.push(destination);
          break;
        } catch (error) {
          if (!isVfsError(error, 'EEXIST') || attempt >= MAX_NAME_ATTEMPTS) throw error;
        }
      }
    } catch (error) {
      result.failed.push({ name, code: codeOf(error) });
    }
  }
  return result;
}

/** What was dropped: items dragged inside the OS (`paths`) or files from the visitor's computer. */
export interface DroppedItems {
  paths: readonly string[] | null;
  files: readonly File[];
}

/**
 * Applies a drop on `targetDir`. The Trash folder is special: dragged items go through the trash
 * (so they get a .trashinfo and stay restorable) and computer files are refused.
 */
export async function dropItems(
  fs: FileSystem,
  trash: Trash,
  items: DroppedItems,
  targetDir: string,
  copy: boolean,
): Promise<OperationResult> {
  if (targetDir === trash.filesDir) {
    if (!items.paths)
      return {
        done: [],
        failed: items.files.map((f) => ({ path: f.name, code: 'EINVAL' as const })),
      };
    const result: OperationResult = { done: [], failed: [] };
    for (const path of items.paths) {
      try {
        result.done.push(join(trash.filesDir, (await trash.trash(path)).name));
      } catch (error) {
        result.failed.push({ path, code: codeOf(error) });
      }
    }
    return result;
  }
  if (items.paths)
    return pastePaths(fs, { mode: copy ? 'copy' : 'cut', paths: items.paths }, targetDir);
  const imported = await importDroppedFiles(fs, items.files, targetDir);
  return {
    done: imported.done,
    failed: imported.failed.map((f) => ({ path: f.name, code: f.code })),
  };
}
