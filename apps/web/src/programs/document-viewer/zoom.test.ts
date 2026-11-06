import { expect, it } from 'vitest';
import { fitWidthScale, nextZoom } from './zoom.ts';

it('steps through zoom levels within bounds', () => {
  expect(nextZoom(1, 1)).toBe(1.25);
  expect(nextZoom(3, 1)).toBe(3);
  expect(nextZoom(0.5, -1)).toBe(0.5);
  expect(nextZoom(1.1, 1)).toBe(1.25);
  expect(nextZoom(1.1, -1)).toBe(1);
});

it('computes the fit-to-width scale', () => {
  expect(fitWidthScale(600, 900)).toBe(1.5);
  expect(fitWidthScale(600, 0)).toBe(1);
});
