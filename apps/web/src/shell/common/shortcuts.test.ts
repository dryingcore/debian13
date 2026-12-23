import { expect, it } from 'vitest';
import { matchShortcut } from './shortcuts.ts';

const key = (
  k: string,
  mods: Partial<Record<'ctrlKey' | 'altKey' | 'shiftKey' | 'metaKey', boolean>> = {},
) => ({
  key: k,
  code: '',
  ctrlKey: false,
  altKey: false,
  shiftKey: false,
  metaKey: false,
  ...mods,
});

it('maps GNOME shortcuts and their browser-safe alternatives', () => {
  expect(matchShortcut(key('Tab', { altKey: true }))).toBe('switchWindows');
  expect(matchShortcut(key('F1', { altKey: true }))).toBe('overview');
  expect(matchShortcut(key('Meta', { metaKey: true }))).toBe('overview');
  expect(matchShortcut(key('A', { metaKey: true }))).toBe('appGrid');
  expect(matchShortcut(key('ArrowUp', { metaKey: true }))).toBe('maximize');
  expect(matchShortcut(key('ArrowLeft', { ctrlKey: true, altKey: true }))).toBe('tileLeft');
  expect(matchShortcut(key('ArrowRight', { metaKey: true }))).toBe('tileRight');
  expect(matchShortcut(key('t', { ctrlKey: true, altKey: true }))).toBe('openTerminal');
  expect(matchShortcut(key('q', { ctrlKey: true }))).toBe('closeApp');
  expect(matchShortcut(key('q'))).toBeNull();
  expect(matchShortcut(key('a', { ctrlKey: true }))).toBeNull();
});
