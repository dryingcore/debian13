import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { launchForTest } from '../test-context.tsx';
import ContactApp from './ContactApp.tsx';
import { contactManifest } from './manifest.ts';

it('copies the e-mail and confirms with a notification', async () => {
  const writeText = vi.fn(() => Promise.resolve());
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
  const { ctx, kernel } = await launchForTest(contactManifest);
  render(<ContactApp ctx={ctx} />);
  expect(screen.getByRole('link', { name: /lein0rb4g@gmail\.com/ })).toHaveAttribute(
    'href',
    'mailto:lein0rb4g@gmail.com',
  );
  await userEvent.click(screen.getByRole('button', { name: 'Copiar e-mail' }));
  expect(writeText).toHaveBeenCalledWith('lein0rb4g@gmail.com');
  expect(kernel.notifications.store.getState().items[0]?.title).toBe('E-mail copiado');
});
