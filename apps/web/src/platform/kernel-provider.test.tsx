import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { KernelProvider } from './kernel-provider.tsx';

it('shows a recovery screen instead of a black page when the boot fails', async () => {
  render(
    <KernelProvider manifests={[]} boot={() => Promise.reject(new Error('IDB closed'))}>
      <p>desktop</p>
    </KernelProvider>,
  );
  const alert = await screen.findByRole('alert');
  expect(alert).toHaveTextContent(/não foi possível iniciar|could not start/i);
  expect(screen.getByRole('button', { name: /Tentar de novo|Try again/ })).toBeInTheDocument();
  expect(
    screen.getByRole('button', { name: /Apagar dados locais|Erase local data/ }),
  ).toBeInTheDocument();
  expect(screen.queryByText('desktop')).not.toBeInTheDocument();
});
