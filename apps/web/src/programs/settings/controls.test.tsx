import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { expect, it } from 'vitest';
import { OptionGroup } from './controls.tsx';

function Style() {
  const [value, setValue] = useState<'light' | 'dark' | 'auto'>('light');
  return (
    <OptionGroup
      label="Estilo"
      value={value}
      onChange={setValue}
      options={[
        { value: 'light', label: 'Claro' },
        { value: 'dark', label: 'Escuro' },
        { value: 'auto', label: 'Automático' },
      ]}
    />
  );
}

it('moves selection and focus together with the arrow keys', async () => {
  const user = userEvent.setup();
  render(<Style />);
  screen.getByRole('radio', { name: 'Claro' }).focus();
  await user.keyboard('{ArrowRight}');
  expect(screen.getByRole('radio', { name: 'Escuro' })).toHaveFocus();
  await user.keyboard('{ArrowRight}');
  expect(screen.getByRole('radio', { name: 'Automático' })).toBeChecked();
  expect(screen.getByRole('radio', { name: 'Automático' })).toHaveFocus();
  await user.keyboard('{ArrowRight}');
  expect(screen.getByRole('radio', { name: 'Claro' })).toBeChecked();
});
