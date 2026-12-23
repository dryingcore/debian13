import { expect, it } from 'vitest';
import { classifySwipe } from './swipe.ts';

const at = (x: number, y: number, t = 0) => ({ x, y, t });

it('classifies swipes by dominant axis', () => {
  expect(classifySwipe(at(100, 500), at(110, 300, 200))).toBe('up');
  expect(classifySwipe(at(100, 100), at(90, 300, 200))).toBe('down');
  expect(classifySwipe(at(300, 100), at(100, 120, 200))).toBe('left');
  expect(classifySwipe(at(100, 100), at(300, 90, 200))).toBe('right');
});

it('ignores short or slow gestures', () => {
  expect(classifySwipe(at(100, 100), at(120, 110, 100))).toBeNull();
  expect(classifySwipe(at(100, 500), at(100, 200, 900))).toBeNull();
});
