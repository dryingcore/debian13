import { describe, expect, it } from 'vitest';
import { createTranslator } from './translator.ts';

describe('createTranslator', () => {
  it('returns plain strings', () => {
    expect(createTranslator('pt-BR')('common.ok')).toBe('OK');
    expect(createTranslator('en')('xdg.Documents')).toBe('Documents');
    expect(createTranslator('pt-BR')('xdg.Desktop')).toBe('Área de Trabalho');
  });

  it('picks plural forms by count', () => {
    expect(createTranslator('pt-BR')('files.itemCount', { count: 1 })).toBe('1 item');
    expect(createTranslator('pt-BR')('files.itemCount', { count: 3 })).toBe('3 itens');
    expect(createTranslator('en')('files.itemCount', { count: 3 })).toBe('3 items');
  });

  it('interpolates named params', () => {
    expect(createTranslator('en')('shell.welcome', { name: 'Ana' })).toBe('Welcome, Ana');
  });
});
