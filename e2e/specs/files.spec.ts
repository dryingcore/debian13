import { expect, test } from '../fixtures.ts';
import { DesktopPage } from '../pages/DesktopPage.ts';
import { FilesPage } from '../pages/FilesPage.ts';

test.describe('files @desktop', () => {
  test.beforeEach(async ({ os, page }) => {
    await os.goto();
    await os.waitForDesktop();
    await new DesktopPage(page).dockItem('files').click();
    await new FilesPage(page).openPlace('Documentos');
  });

  test('create, rename with accents, copy/paste, trash and restore', async ({ page }) => {
    const files = new FilesPage(page);
    const content = files.window.getByTestId('files-content');

    await content.click({ button: 'right', position: { x: 300, y: 200 } });
    await page.getByRole('menuitem', { name: 'Nova pasta' }).click();
    const rename = files.window.getByRole('textbox', { name: 'Novo nome' });
    await expect(rename).toBeFocused();
    await rename.fill('Relatório final');
    await rename.press('Enter');
    await expect(files.item('Relatório final')).toBeVisible();

    await content.click({ button: 'right', position: { x: 300, y: 300 } });
    await page.getByRole('menuitem', { name: 'Novo documento' }).click();
    await files.window.getByRole('textbox', { name: 'Novo nome' }).press('Enter');
    await files.item('Novo documento.txt').click();
    await page.keyboard.press('Control+c');
    await page.keyboard.press('Control+v');
    await expect(files.item('Novo documento (2).txt')).toBeVisible();

    await files.item('Relatório final').click();
    await page.keyboard.press('Delete');
    await expect(files.item('Relatório final')).toHaveCount(0);
    await files.openPlace('Lixeira');
    const trash = files.window.getByTestId('trash-view');
    await trash.locator('[data-name="Relatório final"]').click();
    await trash.getByRole('button', { name: 'Restaurar' }).click();
    await expect(trash.locator('[data-name="Relatório final"]')).toHaveCount(0);
    await files.openPlace('Documentos');
    await expect(files.item('Relatório final')).toBeVisible();
  });

  test('moving a folder into itself fails with a clear message', async ({ page }) => {
    const files = new FilesPage(page);
    const content = files.window.getByTestId('files-content');
    await content.click({ button: 'right', position: { x: 300, y: 200 } });
    await page.getByRole('menuitem', { name: 'Nova pasta' }).click();
    await files.window.getByRole('textbox', { name: 'Novo nome' }).press('Enter');
    await files.item('Nova pasta').click();
    await page.keyboard.press('Control+x');
    await files.item('Nova pasta').dblclick();
    await content.click({ position: { x: 300, y: 200 } });
    await page.keyboard.press('Control+v');
    await expect(
      page.getByRole('status').filter({ hasText: '1 item não pôde ser processado' }),
    ).toBeVisible();
  });

  test('imports files dropped from the computer and offers "Open with" when no app fits', async ({
    page,
  }) => {
    const files = new FilesPage(page);
    await files.window.getByTestId('files-content').evaluate((element) => {
      const transfer = new DataTransfer();
      transfer.items.add(new File(['# Olá'], 'leia-me.md', { type: 'text/markdown' }));
      transfer.items.add(new File(['x'], 'planilha.ods', { type: 'application/zip' }));
      transfer.items.add(new File(['oi'], 'Área.txt', { type: 'text/plain' }));
      element.dispatchEvent(
        new DragEvent('drop', { dataTransfer: transfer, bubbles: true, cancelable: true }),
      );
    });
    await expect(files.item('leia-me.md')).toBeVisible();
    await expect(files.item('Área.txt')).toBeVisible();

    await files.window.getByTestId('files-upload').setInputFiles({
      name: 'enviado.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from('upload'),
    });
    await expect(files.item('enviado.txt')).toBeVisible();

    await files.item('planilha.ods').dblclick();
    const dialog = page.getByRole('dialog', { name: 'Abrir “planilha.ods” com' });
    await expect(dialog).toContainText('Nenhum aplicativo instalado abre este tipo de arquivo.');
    await dialog.getByRole('button', { name: 'Cancelar' }).click();
    await expect(dialog).toBeHidden();
  });
});
