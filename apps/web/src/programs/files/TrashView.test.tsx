import { createTranslator } from '@portfolio/i18n';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { buildProgramContext } from '../../shell/windows/program-context.ts';
import { createTestKernel } from '../../test/test-kernel.tsx';
import { filesManifest } from './manifest.ts';
import { TrashView } from './TrashView.tsx';

it('restores what it can when another window already restored part of the selection', async () => {
  const kernel = await createTestKernel([filesManifest]);
  await kernel.fs.writeFile('/home/ana/a.txt', 'a');
  await kernel.fs.writeFile('/home/ana/b.txt', 'b');
  const a = await kernel.trash.trash('/home/ana/a.txt');
  await kernel.trash.trash('/home/ana/b.txt');
  const { pid, windowId } = await kernel.launch('files', { path: '/home/ana' });
  const ctx = buildProgramContext(
    kernel,
    { windowId, pid, appId: 'files' },
    createTranslator('pt-BR'),
    'pt-BR',
    'desktop',
  );
  render(<TrashView ctx={ctx} />);
  // One user-event instance: the held Ctrl key must carry over to the next click.
  const user = userEvent.setup();
  await user.click(await screen.findByRole('option', { name: /a\.txt/ }));
  // Ctrl+click adds to the selection.
  await user.click(screen.getByRole('option', { name: /b\.txt/ }));
  await user.keyboard('{Control>}');
  await user.click(screen.getByRole('option', { name: /a\.txt/ }));
  await user.keyboard('{/Control}');

  // "Another window" restores a.txt first: it is still selected here.
  await kernel.trash.restore(a.name);
  await user.click(screen.getByRole('button', { name: 'Restaurar' }));

  await waitFor(async () => {
    expect(await kernel.fs.exists('/home/ana/b.txt')).toBe(true);
  });
  const titles = kernel.notifications.store.getState().items.map((n) => n.title);
  expect(titles).toContain('1 item não pôde ser processado');
  expect(screen.getByRole('button', { name: 'Restaurar' })).toBeDisabled();
});
