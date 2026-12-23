import type { Project } from '../sdk/index.ts';
import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { projectsManifest } from './manifest.ts';
import { launchForTest } from '../test-context.tsx';
import { ProjectDetail } from './ProjectDetail.tsx';

const base: Project = {
  slug: 'demo',
  title: 'Demo',
  tagline: 'Tagline',
  period: '2025',
  role: 'Dev',
  stack: ['TypeScript'],
  highlights: ['Rápido'],
  featured: true,
  order: 1,
  links: { demo: null, code: null },
  markdown: '',
  html: '<p>Corpo</p>',
};

it('hides link buttons while links are pending', async () => {
  const { ctx } = await launchForTest(projectsManifest);
  render(<ProjectDetail ctx={ctx} project={base} onBack={vi.fn()} />);
  expect(screen.getByRole('heading', { name: 'Demo' })).toBeInTheDocument();
  expect(screen.queryByRole('link', { name: 'Ver código' })).toBeNull();
  expect(screen.queryByRole('link', { name: 'Abrir demo' })).toBeNull();
});

it('shows a code link that opens in a new tab when available', async () => {
  const { ctx } = await launchForTest(projectsManifest);
  render(
    <ProjectDetail
      ctx={ctx}
      project={{ ...base, links: { demo: null, code: 'https://github.com/x/y' } }}
      onBack={vi.fn()}
    />,
  );
  const link = screen.getByRole('link', { name: 'Ver código' });
  expect(link).toHaveAttribute('href', 'https://github.com/x/y');
  expect(link).toHaveAttribute('target', '_blank');
});
