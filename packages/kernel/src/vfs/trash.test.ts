import { beforeEach, describe, expect, it } from 'vitest';
import { createTestFs } from './test-fs.ts';
import { createTrash, type Trash } from './trash.ts';
import type { FileSystem } from './overlay-fs.ts';

const deletedAt = new Date(2026, 9, 26, 14, 32, 5).getTime();

describe('createTrash', () => {
  let fs: FileSystem;
  let trash: Trash;

  beforeEach(async () => {
    fs = createTestFs(['/home', '/home/ana', '/home/ana/Documents'], () => deletedAt);
    await fs.writeFile('/home/ana/Documents/meu cv.md', 'cv');
    trash = createTrash({ fs, home: '/home/ana', now: () => deletedAt });
  });

  it('moves files and writes a freedesktop .trashinfo', async () => {
    const item = await trash.trash('/home/ana/Documents/meu cv.md');
    expect(item).toEqual({
      name: 'meu cv.md',
      originalPath: '/home/ana/Documents/meu cv.md',
      deletedAt,
      kind: 'file',
    });
    expect(trash.filesDir).toBe('/home/ana/.local/share/Trash/files');
    expect(await fs.readText('/home/ana/.local/share/Trash/files/meu cv.md')).toBe('cv');
    expect(await fs.readText('/home/ana/.local/share/Trash/info/meu cv.md.trashinfo')).toBe(
      '[Trash Info]\nPath=/home/ana/Documents/meu%20cv.md\nDeletionDate=2026-10-26T14:32:05\n',
    );
    expect(await fs.exists('/home/ana/Documents/meu cv.md')).toBe(false);
    expect(await trash.list()).toEqual([item]);
  });

  it('restores next to an existing file with a unique name', async () => {
    await trash.trash('/home/ana/Documents/meu cv.md');
    await fs.writeFile('/home/ana/Documents/meu cv.md', 'novo');
    expect(await trash.restore('meu cv.md')).toBe('/home/ana/Documents/meu cv (2).md');
    expect(await fs.readText('/home/ana/Documents/meu cv (2).md')).toBe('cv');
    expect(await trash.list()).toEqual([]);
  });

  it('recreates missing parents on restore', async () => {
    await trash.trash('/home/ana/Documents/meu cv.md');
    await fs.rm('/home/ana/Documents', { recursive: true });
    expect(await trash.restore('meu cv.md')).toBe('/home/ana/Documents/meu cv.md');
  });

  it('removes single items and empties everything', async () => {
    await fs.mkdir('/home/ana/pasta');
    await trash.trash('/home/ana/Documents/meu cv.md');
    await trash.trash('/home/ana/pasta');
    expect((await trash.list()).map((i) => i.kind).sort()).toEqual(['directory', 'file']);
    await trash.remove('pasta');
    expect(await trash.list()).toHaveLength(1);
    await trash.empty();
    expect(await fs.readdir('/home/ana/.local/share/Trash/files')).toEqual([]);
    expect(await fs.readdir('/home/ana/.local/share/Trash/info')).toEqual([]);
  });
});
