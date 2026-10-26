import { createTranslator } from '@portfolio/i18n';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { buildProgramContext } from '../../shell/windows/program-context.ts';
import { createTestKernel } from '../../test/test-kernel.tsx';
import FilesApp from './FilesApp.tsx';
import { filesManifest } from './manifest.ts';

it('keeps Delete/Ctrl+A for text while typing in the search box', async () => {
  const kernel = await createTestKernel([filesManifest]);
  await kernel.fs.writeFile('/home/ana/relatorio.md', 'x');
  const { pid, windowId } = await kernel.launch('files', { path: '/home/ana' });
  const ctx = buildProgramContext(
    kernel,
    { windowId, pid, appId: 'files' },
    createTranslator('pt-BR'),
    'pt-BR',
    'desktop',
  );
  render(<FilesApp ctx={ctx} />);

  await userEvent.click(await screen.findByRole('option', { name: /relatorio\.md/ }));
  await userEvent.click(screen.getByRole('button', { name: 'Buscar nesta pasta' }));
  const search = screen.getByRole('searchbox', { name: 'Buscar nesta pasta' });
  await userEvent.type(search, 'rel');
  await userEvent.keyboard('{Control>}a{/Control}{Delete}');

  expect(search).toHaveValue('');
  expect(await kernel.fs.exists('/home/ana/relatorio.md')).toBe(true);
});
