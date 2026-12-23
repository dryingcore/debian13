import { act, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { expect, it, vi } from 'vitest';
import type { ProgramManifest } from '../../programs/sdk/index.ts';
import { createTestKernel, withKernel } from '../../test/test-kernel.tsx';
import { SessionRoot } from './SessionRoot.tsx';

function Counter() {
  const [count, setCount] = useState(0);
  return (
    <button
      type="button"
      onClick={() => {
        setCount((c) => c + 1);
      }}
    >
      cliques {count}
    </button>
  );
}

const counter: ProgramManifest = vi.hoisted(() => ({
  id: 'counter',
  nameKey: 'xdg.Documents',
  icon: 'folder',
  category: 'utilities',
  mimeTypes: [],
  singleInstance: false,
  pinnedByDefault: false,
  defaultWindow: { width: 400, height: 300, minWidth: 200, minHeight: 150 },
  load: () => Promise.resolve({ default: Counter }),
}));

vi.mock('../../programs/catalog/index.ts', () => ({ programs: [counter] }));

it('keeps open apps and their state across lock and unlock, with shortcuts off while locked', async () => {
  const kernel = await createTestKernel([counter]);
  if (kernel.session.store.getState().state !== 'desktop') await kernel.session.login();
  render(withKernel(kernel, <SessionRoot />));
  await act(() => kernel.launch('counter'));
  fireEvent.click(await screen.findByRole('button', { name: 'cliques 0' }));
  fireEvent.click(screen.getByRole('button', { name: 'cliques 1' }));

  act(() => {
    kernel.session.lock();
  });
  fireEvent.keyDown(window, { key: 'F1', altKey: true });
  expect(screen.queryByTestId('activities-overview')).not.toBeInTheDocument();

  act(() => {
    kernel.session.unlock();
  });
  expect(await screen.findByRole('button', { name: 'cliques 2' })).toBeInTheDocument();
});
