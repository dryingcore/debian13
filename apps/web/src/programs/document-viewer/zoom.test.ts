import { expect, it } from 'vitest';
import { fitWidthScale, nextZoom, resolveZoom } from './zoom.ts';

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

it('zooms from the scale actually shown when the page fits the width', () => {
  // A narrow window fits the page at 60%: zooming out must shrink it, not jump to 75%.
  expect(nextZoom(resolveZoom('fit', 0.6), -1)).toBe(0.5);
  expect(nextZoom(resolveZoom('fit', 0.6), 1)).toBe(0.75);
  expect(resolveZoom(1.5, 0.6)).toBe(1.5);
});
