import { createTranslator } from '@portfolio/i18n';
import { expect, it } from 'vitest';
import { xdgDisplayName } from './xdg.ts';

const pt = createTranslator('pt-BR');
const en = createTranslator('en');

it('localizes well-known XDG folders and keeps other names', () => {
  expect(xdgDisplayName('/home/ana/Desktop', '/home/ana', pt)).toBe('Área de Trabalho');
  expect(xdgDisplayName('/home/ana', '/home/ana', pt)).toBe('Pasta pessoal');
  expect(xdgDisplayName('/home/ana/.local/share/Trash/files', '/home/ana', en)).toBe('Trash');
  expect(xdgDisplayName('/home/ana/x', '/home/ana', pt)).toBe('x');
  expect(xdgDisplayName('/home/ana/Documents/Projects', '/home/ana', pt)).toBe('Projects');
  expect(xdgDisplayName('/', '/home/ana', pt)).toBe('/');
});
