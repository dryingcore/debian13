import { describe, expect, it } from 'vitest';
import { cascadePosition, clampToWorkArea, fitSize, snapZone, tiledRect } from './geometry.ts';

const area = { x: 0, y: 32, width: 1280, height: 688 };

describe('geometry', () => {
  it('keeps the title bar reachable', () => {
    expect(clampToWorkArea({ x: 2000, y: -50, width: 400, height: 300 }, area)).toEqual({
      x: 1280 - 48,
      y: 32,
      width: 400,
      height: 300,
    });
    expect(clampToWorkArea({ x: -1000, y: 5000, width: 400, height: 300 }, area)).toEqual({
      x: -400 + 48,
      y: 32 + 688 - 48,
      width: 400,
      height: 300,
    });
  });

  it('detects snap zones near the work area edges', () => {
    expect(snapZone({ x: 600, y: 33 }, area)).toBe('maximize');
    expect(snapZone({ x: 3, y: 300 }, area)).toBe('left');
    expect(snapZone({ x: 1278, y: 300 }, area)).toBe('right');
    expect(snapZone({ x: 600, y: 300 }, area)).toBeNull();
  });

  it('computes half-screen rects', () => {
    expect(tiledRect('right', area)).toEqual({ x: 640, y: 32, width: 640, height: 688 });
    expect(tiledRect('left', area)).toEqual({ x: 0, y: 32, width: 640, height: 688 });
  });

  it('fits a size between the minimum and the work area', () => {
    expect(fitSize({ width: 5000, height: 100 }, { width: 200, height: 150 }, area)).toEqual({
      width: 1280,
      height: 150,
    });
  });

  it('cascades new windows by 32px', () => {
    const first = cascadePosition([], { width: 400, height: 300 }, area);
    const second = cascadePosition(
      [{ ...first, width: 400, height: 300 }],
      { width: 400, height: 300 },
      area,
    );
    expect(second).toEqual({ x: first.x + 32, y: first.y + 32 });
  });
});
