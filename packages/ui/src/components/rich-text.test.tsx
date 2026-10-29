import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { Card } from './Card.tsx';
import { Chip } from './Chip.tsx';
import { RichText } from './RichText.tsx';

it('renders pre-sanitized HTML as readable text', () => {
  render(<RichText html="<p>Olá <strong>mundo</strong></p>" />);
  expect(screen.getByText(/Olá/).textContent).toBe('Olá mundo');
});

it('makes clickable chips toggle buttons', () => {
  render(
    <>
      <Chip>TypeScript</Chip>
      <Chip selected onClick={vi.fn()}>
        React
      </Chip>
    </>,
  );
  expect(screen.queryByRole('button', { name: 'TypeScript' })).toBeNull();
  expect(screen.getByRole('button', { name: 'React' })).toHaveAttribute('aria-pressed', 'true');
});

it('renders cards as articles or buttons', () => {
  render(
    <>
      <Card>Static</Card>
      <Card onClick={vi.fn()}>Clickable</Card>
    </>,
  );
  expect(screen.getByRole('article')).toHaveTextContent('Static');
  expect(screen.getByRole('button', { name: 'Clickable' })).toBeInTheDocument();
});
