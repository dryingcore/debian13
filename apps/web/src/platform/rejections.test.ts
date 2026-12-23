import { createTranslator } from '@portfolio/i18n';
import { VfsError } from '@portfolio/kernel';
import { expect, it } from 'vitest';
import { notificationForRejection } from './rejections.ts';

const t = createTranslator('pt-BR');

it('turns unhandled VFS errors into a user notification', () => {
  expect(notificationForRejection(new VfsError('ENOSPC', '/x'), t)).toEqual({
    title: 'Não foi possível salvar as alterações',
    body: 'Espaço insuficiente no navegador.',
    icon: 'dialog-warning-symbolic',
  });
});

it('ignores unrelated rejections', () => {
  expect(notificationForRejection(new Error('network'), t)).toBeNull();
  expect(notificationForRejection(undefined, t)).toBeNull();
});
