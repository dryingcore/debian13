import { expect, it } from 'vitest';
import { uniqueName } from './naming.ts';
import { createTestFs } from './test-fs.ts';

it('appends (n) before the extension until the name is free', async () => {
  const fs = createTestFs(['/d']);
  expect(await uniqueName(fs, '/d', 'relatório.md')).toBe('relatório.md');
  await fs.writeFile('/d/relatório.md', '');
  expect(await uniqueName(fs, '/d', 'relatório.md')).toBe('relatório (2).md');
  await fs.writeFile('/d/relatório (2).md', '');
  expect(await uniqueName(fs, '/d', 'relatório.md')).toBe('relatório (3).md');
  expect(await uniqueName(fs, '/d', 'relatório (2).md')).toBe('relatório (3).md');
  await fs.mkdir('/d/Nova pasta');
  expect(await uniqueName(fs, '/d', 'Nova pasta')).toBe('Nova pasta (2)');
});
