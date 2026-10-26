import { expect, it } from 'vitest';
import type { ProgramManifest, ProgramModule } from '../../programs/sdk/index.ts';
import { loadProgram } from './load-program.ts';

it('retries a program whose code failed to load instead of caching the failure', async () => {
  let attempts = 0;
  const module: ProgramModule = { default: () => null };
  const manifest = {
    id: 'flaky',
    load: () =>
      ++attempts === 1 ? Promise.reject(new Error('chunk 404')) : Promise.resolve(module),
  } as unknown as ProgramManifest;

  await expect(loadProgram(manifest)).rejects.toThrow('chunk 404');
  await expect(loadProgram(manifest)).resolves.toBe(module);
  await expect(loadProgram(manifest)).resolves.toBe(module);
  expect(attempts).toBe(2);
});
