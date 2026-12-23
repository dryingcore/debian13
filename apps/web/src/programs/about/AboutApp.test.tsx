import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { launchForTest } from '../test-context.tsx';
import AboutApp from './AboutApp.tsx';
import { aboutManifest } from './manifest.ts';

it('shows the profile and switches language with the context', async () => {
  const { ctx, contextFor } = await launchForTest(aboutManifest);
  const { rerender } = render(<AboutApp ctx={ctx} />);
  expect(
    screen.getByRole('heading', { name: 'Gabriel Antunes Rocha', level: 1 }),
  ).toBeInTheDocument();
  expect(screen.getByText('Engenheiro de Software | Backend & Full Stack')).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Experiência' })).toBeInTheDocument();
  rerender(<AboutApp ctx={contextFor('en')} />);
  expect(screen.getByText('Software Engineer | Backend & Full Stack')).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Experience' })).toBeInTheDocument();
});
