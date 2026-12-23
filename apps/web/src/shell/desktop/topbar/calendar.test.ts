import { expect, it } from 'vitest';
import { monthGrid } from './calendar.ts';

it('builds a 6-week grid starting on the configured weekday', () => {
  const grid = monthGrid(2026, 9, 0);
  expect(grid).toHaveLength(6);
  expect(grid.every((week) => week.length === 7)).toBe(true);
  const first = grid[0]?.[0];
  expect(first?.date.getFullYear()).toBe(2026);
  expect(first?.date.getMonth()).toBe(8);
  expect(first?.date.getDate()).toBe(27);
  expect(first?.inMonth).toBe(false);
  expect(grid.flat().filter((d) => d.inMonth)).toHaveLength(31);
});

it('supports Monday-first weeks', () => {
  expect(monthGrid(2026, 9, 1)[0]?.[0]?.date.getDate()).toBe(28);
});
