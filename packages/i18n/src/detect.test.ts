import { expect, it } from 'vitest';
import { detectLocale } from './detect.ts';

it('maps any Portuguese variant to pt-BR and everything else to en', () => {
  expect(detectLocale(['pt-PT', 'en'])).toBe('pt-BR');
  expect(detectLocale(['de-DE', 'en-US'])).toBe('en');
  expect(detectLocale([])).toBe('en');
});
