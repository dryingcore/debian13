import { expect, it } from 'vitest';
import { applyTheme } from './theme.ts';

it('writes the theme attribute and accent/scale variables', () => {
  const root = document.createElement('div');
  applyTheme(root, { theme: 'dark', accent: 'debian', largeText: true, reduceMotion: true });
  expect(root.dataset['theme']).toBe('dark');
  expect(root.style.getPropertyValue('--accent-bg')).toBe('#D70A53');
  expect(root.style.getPropertyValue('--accent-fg')).toBe('#ffffff');
  expect(root.style.getPropertyValue('--font-scale')).toBe('1.15');
  expect(root.style.getPropertyValue('--motion-scale')).toBe('0');
  applyTheme(root, { theme: 'light', accent: 'green', largeText: false, reduceMotion: false });
  expect(root.dataset['theme']).toBe('light');
  expect(root.style.getPropertyValue('--accent-bg')).toBe('#3a944a');
  expect(root.style.getPropertyValue('--font-scale')).toBe('1');
});
