import { act, renderHook, waitFor } from '@testing-library/react';
import { expect, it } from 'vitest';
import { createTestKernel } from '../../test/test-kernel.tsx';
import { useDirectory } from './hooks.ts';

it('notices when the listed folder or one of its parents is moved away', async () => {
  const kernel = await createTestKernel([]);
  await kernel.fs.mkdir('/home/ana/Documents/report', { recursive: true });
  await kernel.fs.writeFile('/home/ana/Documents/report/a.txt', 'a');
  const { result } = renderHook(() =>
    useDirectory({ fs: kernel.fs }, '/home/ana/Documents/report'),
  );
  await waitFor(() => {
    expect(result.current.entries.map((e) => e.name)).toEqual(['a.txt']);
  });

  await act(() => kernel.fs.rename('/home/ana/Documents', '/home/ana/Docs'));
  await waitFor(() => {
    expect(result.current.error?.code).toBe('ENOENT');
  });
  expect(result.current.entries).toEqual([]);

  // Moved back: the listing comes back too.
  await act(() => kernel.fs.rename('/home/ana/Docs', '/home/ana/Documents'));
  await waitFor(() => {
    expect(result.current.entries.map((e) => e.name)).toEqual(['a.txt']);
  });
});
