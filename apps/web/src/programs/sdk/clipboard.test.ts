import { expect, it } from 'vitest';
import { createFileClipboard } from './clipboard.ts';

it('holds one copy/cut selection shared by every Files window', () => {
  const clipboard = createFileClipboard();
  expect(clipboard.get()).toBeNull();
  clipboard.set({ mode: 'cut', paths: ['/a'] });
  expect(clipboard.store.getState()).toEqual({ mode: 'cut', paths: ['/a'] });
  clipboard.clear();
  expect(clipboard.get()).toBeNull();
});
