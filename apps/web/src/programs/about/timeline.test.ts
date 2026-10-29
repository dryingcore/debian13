import { createTranslator } from '@portfolio/i18n';
import { expect, it } from 'vitest';
import { formatPeriod, sortTimeline } from './timeline.ts';

it('formats periods like a CV', () => {
  expect(formatPeriod('2026-01', null, 'pt-BR', createTranslator('pt-BR'))).toBe(
    'jan 2026 – Presente',
  );
  expect(formatPeriod('2024-10', '2025-01', 'en', createTranslator('en'))).toBe(
    'Oct 2024 – Jan 2025',
  );
});

it('sorts the newest first, ongoing roles first on ties', () => {
  const item = (id: string, start: string, end: string | null) => ({ id, start, end });
  expect(
    sortTimeline([
      item('a', '2024-10', '2025-01'),
      item('b', '2026-01', '2026-06'),
      item('c', '2026-01', null),
    ]).map((i) => i.id),
  ).toEqual(['c', 'b', 'a']);
});
