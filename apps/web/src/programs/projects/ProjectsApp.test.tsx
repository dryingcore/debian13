import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { launchForTest } from '../test-context.tsx';
import { projectsManifest } from './manifest.ts';
import ProjectsApp from './ProjectsApp.tsx';

it('shows the project asked for by a new launch while already open', async () => {
  const { ctx } = await launchForTest(projectsManifest);
  const { rerender } = render(<ProjectsApp ctx={ctx} />);
  expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument();

  const ghzlog = { ...ctx, args: { path: 'ghzlog' } };
  rerender(<ProjectsApp ctx={ghzlog} />);
  expect(screen.getByRole('heading', { level: 1, name: 'GHZLog' })).toBeInTheDocument();

  // Back to the grid, then the same project is asked for again (a new args object).
  fireEvent.click(screen.getByRole('button', { name: /Voltar/ }));
  expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument();
  rerender(<ProjectsApp ctx={{ ...ctx, args: { path: 'ghzlog' } }} />);
  expect(screen.getByRole('heading', { level: 1, name: 'GHZLog' })).toBeInTheDocument();
});
