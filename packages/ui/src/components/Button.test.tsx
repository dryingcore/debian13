import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { Button } from './Button.tsx';
import { IconButton } from './IconButton.tsx';

it('renders buttons with variants', async () => {
  const onClick = vi.fn();
  render(
    <Button variant="suggested" onClick={onClick}>
      Entrar
    </Button>,
  );
  const button = screen.getByRole('button', { name: 'Entrar' });
  expect(button).toHaveAttribute('data-variant', 'suggested');
  expect(button).toHaveAttribute('type', 'button');
  await userEvent.click(button);
  expect(onClick).toHaveBeenCalledOnce();
});

it('always labels icon buttons', () => {
  render(<IconButton icon="window-close-symbolic" label="Fechar" />);
  expect(screen.getByRole('button', { name: 'Fechar' })).toBeInTheDocument();
});
