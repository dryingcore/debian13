import { expect, it } from 'vitest';
import { parseLaunchParams } from './launch-params.ts';

it('parses boot skipping and deep links', () => {
  expect(parseLaunchParams('?open=files&path=%2Fhome%2Fana%2F%C3%81rea')).toEqual({
    bootSkip: true,
    open: 'files',
    path: '/home/ana/Área',
  });
  expect(parseLaunchParams('?boot=skip')).toEqual({ bootSkip: true });
  expect(parseLaunchParams('')).toEqual({ bootSkip: false });
  expect(parseLaunchParams('?path=/x')).toEqual({ bootSkip: false });
});

it('reads the welcome opt-out used by tests and demos', () => {
  expect(parseLaunchParams('?boot=skip&welcome=0')).toEqual({ bootSkip: true, welcome: false });
  expect(parseLaunchParams('?boot=skip')).not.toHaveProperty('welcome');
});
