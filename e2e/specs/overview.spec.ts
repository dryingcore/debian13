import { expect, test } from '../fixtures.ts';
import { WindowPage } from '../pages/WindowPage.ts';

test.describe('activities overview @desktop', () => {
  test('Alt+F1 opens the overview, typing searches and Enter opens the result', async ({
    os,
    page,
  }) => {
    await os.goto();
    await os.waitForDesktop();
    await page.keyboard.press('Alt+F1');
    const overview = page.getByTestId('activities-overview');
    await expect(overview).toBeVisible();
    await page.keyboard.type('arq');
    await expect(
      overview.getByTestId('search-results').getByRole('button', { name: 'Arquivos' }),
    ).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(overview).toBeHidden();
    await expect(new WindowPage(page, 'files').frame).toBeVisible();
  });

  test('typing on the empty desktop starts a search', async ({ os, page }) => {
    await os.goto();
    await os.waitForDesktop();
    await page.keyboard.type('docu');
    await expect(
      page.getByTestId('search-results').getByRole('button', { name: 'Documentos', exact: true }),
    ).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('activities-overview')).toBeHidden();
  });

  test('the dock button opens the app grid and window thumbnails focus windows', async ({
    os,
    page,
  }) => {
    await os.goto();
    await os.waitForDesktop();
    await page.getByTestId('dock-show-apps').click();
    await page.getByTestId('app-grid').getByRole('button', { name: 'Arquivos' }).click();
    await expect(new WindowPage(page, 'files').frame).toBeVisible();
    await page.getByRole('button', { name: 'Atividades' }).click();
    await page.getByTestId('window-thumbnail').first().click();
    await expect(page.getByTestId('activities-overview')).toBeHidden();
    await expect(new WindowPage(page, 'files').frame).toHaveAttribute('data-focused', 'true');
  });

  test('Alt+Tab switches between apps', async ({ os, page }) => {
    await os.goto();
    await os.waitForDesktop();
    await page.getByTestId('dock-item-files').click();
    await page.getByTestId('dock-item-files').click({ button: 'right' });
    await page.getByRole('menuitem', { name: 'Nova janela' }).click();
    await expect(page.locator('section[data-app-id="files"]')).toHaveCount(2);
    await page.keyboard.down('Alt');
    await page.keyboard.press('Tab');
    await expect(page.getByTestId('alt-tab')).toBeVisible();
    await page.keyboard.up('Alt');
    await expect(page.getByTestId('alt-tab')).toBeHidden();
  });
});
