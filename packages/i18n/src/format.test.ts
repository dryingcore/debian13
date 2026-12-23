import { expect, it } from 'vitest';
import { formatDateTime } from './format.ts';

const date = new Date(2026, 9, 26, 14, 32);

it('formats the clock with 24h time', () => {
  expect(formatDateTime(date, 'pt-BR', 'clock')).toBe('14:32');
});

it('formats the top bar like GNOME', () => {
  expect(formatDateTime(date, 'en', 'topbar')).toBe('Mon Oct 26  14:32');
  expect(formatDateTime(date, 'pt-BR', 'topbar')).toBe('seg 26 out 14:32');
});
