import { describe, expect, it } from 'vitest';
import { cellAt, layoutIcons } from './desktop-icons-model.ts';

describe('layoutIcons', () => {
  it('keeps saved positions and fills the rest column by column', () => {
    expect(layoutIcons(['a', 'b', 'c'], { b: { col: 3, row: 0 } }, 2)).toEqual({
      a: { col: 0, row: 0 },
      b: { col: 3, row: 0 },
      c: { col: 0, row: 1 },
    });
  });

  it('skips cells taken by saved icons and ignores saved names that no longer exist', () => {
    expect(layoutIcons(['a', 'b'], { b: { col: 0, row: 0 }, gone: { col: 0, row: 1 } }, 2)).toEqual(
      {
        a: { col: 0, row: 1 },
        b: { col: 0, row: 0 },
      },
    );
  });

  it('drops saved positions that fall outside the visible rows', () => {
    expect(layoutIcons(['a'], { a: { col: 0, row: 9 } }, 3)).toEqual({ a: { col: 0, row: 0 } });
  });
});

it('maps a point to a grid cell', () => {
  expect(cellAt({ x: 10, y: 10 }, { x: 0, y: 0 })).toEqual({ col: 0, row: 0 });
  expect(cellAt({ x: 250, y: 230 }, { x: 0, y: 0 })).toEqual({ col: 2, row: 2 });
});

describe('parseSavedIcons', () => {
  it('keeps only valid cells and never throws on corrupted files', async () => {
    const { parseSavedIcons } = await import('./desktop-icons-model.ts');
    expect(parseSavedIcons('null')).toEqual({});
    expect(parseSavedIcons('not json')).toEqual({});
    expect(parseSavedIcons('[1,2]')).toEqual({});
    expect(
      parseSavedIcons(
        JSON.stringify({
          a: { col: 1, row: 2 },
          b: { col: '1', row: 0 },
          c: null,
          d: { col: -1, row: 0 },
        }),
      ),
    ).toEqual({ a: { col: 1, row: 2 } });
  });
});
