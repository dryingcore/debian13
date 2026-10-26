import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { act } from 'react';
import { describe, expect, it } from 'vitest';
import type { ProgramManifest } from '../../programs/sdk/index.ts';
import { createTestKernel, withKernel } from '../../test/test-kernel.tsx';
import { WindowLayer } from './WindowLayer.tsx';

let renders = 0;

const crashing: ProgramManifest = {
  id: 'crashy',
  nameKey: 'xdg.Documents',
  icon: 'folder',
  category: 'utilities',
  mimeTypes: [],
  singleInstance: false,
  pinnedByDefault: false,
  defaultWindow: { width: 400, height: 300, minWidth: 200, minHeight: 150 },
  load: () =>
    Promise.resolve({
      default: () => {
        renders++;
        throw new Error('boom');
      },
    }),
};

const hello: ProgramManifest = {
  ...crashing,
  id: 'hello',
  load: () => Promise.resolve({ default: ({ ctx }) => <p>hello {ctx.user.displayName}</p> }),
};

const area = { x: 0, y: 32, width: 1280, height: 688 };

describe('WindowLayer', () => {
  it('renders programs inside labelled window frames', async () => {
    const kernel = await createTestKernel([hello]);
    render(withKernel(kernel, <WindowLayer programs={[hello]} workArea={area} />));
    await act(() => kernel.launch('hello'));
    expect(await screen.findByText('hello Ana')).toBeInTheDocument();
    const frame = screen.getByRole('dialog', { name: 'Documentos' });
    expect(frame).toHaveAttribute('data-app-id', 'hello');
    expect(frame).toHaveAttribute('data-state', 'normal');
    await userEvent.click(screen.getByRole('button', { name: 'Maximizar' }));
    expect(frame).toHaveAttribute('data-state', 'maximized');
    await userEvent.click(screen.getByRole('button', { name: 'Fechar' }));
    expect(screen.queryByRole('dialog', { name: 'Documentos' })).not.toBeInTheDocument();
    expect(kernel.processes.list()).toEqual([]);
  });

  it('isolates a crashing program and can restart it', async () => {
    const kernel = await createTestKernel([crashing]);
    render(withKernel(kernel, <WindowLayer programs={[crashing]} workArea={area} />));
    await act(() => kernel.launch('crashy'));
    const crash = await screen.findByRole('alertdialog', {
      name: 'O aplicativo Documentos travou',
    });
    const before = renders;
    await userEvent.click(within(crash).getByRole('button', { name: 'Reiniciar' }));
    expect(renders).toBeGreaterThan(before);
    const again = await screen.findByRole('alertdialog', {
      name: 'O aplicativo Documentos travou',
    });
    await userEvent.click(within(again).getByRole('button', { name: 'Fechar' }));
    expect(kernel.windows.store.getState().order).toEqual([]);
  });
});
