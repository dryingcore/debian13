import { expect, it } from 'vitest';
import { bootLogLines } from './boot-log.ts';

it('produces systemd-style boot lines ending at the graphical target', () => {
  const lines = bootLogLines('debian');
  expect(lines).toContain('[  OK  ] Started systemd-journald.service - Journal Service.');
  expect(lines).toContain('[  OK  ] Started gdm.service - GNOME Display Manager.');
  expect(lines.some((line) => line.includes('debian'))).toBe(true);
  expect(lines.at(-1)).toBe('[  OK  ] Reached target graphical.target - Graphical Interface.');
});
