import { expect, it } from 'vitest';
import { pathSegments } from './PathBar.tsx';

it('builds breadcrumbs from home, or from / outside home', () => {
  expect(pathSegments('/home/ana/Documents/cv', '/home/ana')).toEqual([
    '/home/ana',
    '/home/ana/Documents',
    '/home/ana/Documents/cv',
  ]);
  expect(pathSegments('/home/ana', '/home/ana')).toEqual(['/home/ana']);
  expect(pathSegments('/etc/apt', '/home/ana')).toEqual(['/', '/etc', '/etc/apt']);
  expect(pathSegments('/home/anabela', '/home/ana')).toEqual(['/', '/home', '/home/anabela']);
});
