import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { Popover } from './Popover.tsx';

it('keeps keyboard focus where it is when the parent re-renders with a new onClose', () => {
  const anchor = document.createElement('button');
  document.body.append(anchor);
  const menu = (onClose: () => void) => (
    <Popover anchor={anchor} open onClose={onClose} label="Menu">
      <button type="button">Primeiro</button>
      <button type="button">Desligar</button>
    </Popover>
  );
  const { rerender } = render(menu(() => undefined));
  expect(screen.getByRole('button', { name: 'Primeiro' })).toHaveFocus();
  screen.getByRole('button', { name: 'Desligar' }).focus();

  // e.g. the top bar clock ticks: a new inline close function every render.
  rerender(menu(() => undefined));
  expect(screen.getByRole('button', { name: 'Desligar' })).toHaveFocus();
  anchor.remove();
});
