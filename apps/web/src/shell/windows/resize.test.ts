import { expect, it } from 'vitest';
import { resizeRect } from './resize.ts';

const start = { x: 100, y: 100, width: 400, height: 300 };
const min = { width: 200, height: 150 };

it('grows from the south-east corner', () => {
  expect(resizeRect(start, 'se', 50, 20, min)).toEqual({ x: 100, y: 100, width: 450, height: 320 });
});

it('moves the origin when dragging north-west and stops at the minimum size', () => {
  expect(resizeRect(start, 'nw', 30, 40, min)).toEqual({ x: 130, y: 140, width: 370, height: 260 });
  expect(resizeRect(start, 'nw', 500, 500, min)).toEqual({
    x: 300,
    y: 250,
    width: 200,
    height: 150,
  });
});

it('only changes the dragged axis on edges', () => {
  expect(resizeRect(start, 'e', 10, 99, min)).toEqual({ ...start, width: 410 });
  expect(resizeRect(start, 'n', 99, -10, min)).toEqual({ ...start, y: 90, height: 310 });
});
