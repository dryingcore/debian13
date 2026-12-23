import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { launchForTest } from '../test-context.tsx';
import { settingsManifest } from './manifest.ts';
import SettingsApp from './SettingsApp.tsx';

it('switches to the page asked for by a new launch while already open', async () => {
  const { ctx } = await launchForTest(settingsManifest);
  const { rerender } = render(<SettingsApp ctx={{ ...ctx, args: { path: 'dock' } }} />);
  expect(screen.getByRole('button', { name: 'Dock', current: 'page' })).toBeInTheDocument();
  rerender(<SettingsApp ctx={{ ...ctx, args: { path: 'sound' } }} />);
  expect(screen.getByRole('button', { name: 'Som', current: 'page' })).toBeInTheDocument();
});
