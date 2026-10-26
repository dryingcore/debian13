import { expect, test } from '../fixtures.ts';
import { WindowPage } from '../pages/WindowPage.ts';

test.describe('desktop @desktop', () => {
  test('shows the wallpaper and the default icons', async ({ os, page }) => {
    await os.goto();
    await os.waitForDesktop();
    await expect(page.getByTestId('wallpaper')).toHaveAttribute(
      'style',
      /background-image: url\("blob:/,
    );
    const icons = page.getByTestId('desktop-icon');
    await expect(icons.filter({ hasText: 'Pasta pessoal' })).toBeVisible();
    await expect(icons.filter({ hasText: 'Lixeira' })).toBeVisible();
    await expect(icons.filter({ hasText: 'Projetos' })).toBeVisible();
  });

  test('opens a desktop link in Files', async ({ os, page }) => {
    await os.goto();
    await os.waitForDesktop();
    await page.getByTestId('desktop-icon').filter({ hasText: 'Projetos' }).dblclick();
    await expect(new WindowPage(page, 'files').frame).toHaveAttribute('aria-label', 'Projetos');
  });

  test('creates a folder from the background menu and selects with a rubber band', async ({
    os,
    page,
  }) => {
    await os.goto();
    await os.waitForDesktop();
    await page.mouse.click(900, 400, { button: 'right' });
    await page.getByRole('menuitem', { name: 'Nova pasta' }).click();
    const folder = page.getByTestId('desktop-icon').filter({ hasText: 'Nova pasta' });
    await expect(folder).toBeVisible();

    await page.mouse.move(5, 40);
    await page.mouse.down();
    await page.mouse.move(400, 500, { steps: 8 });
    await page.mouse.up();
    await expect(
      page.locator('[data-testid="desktop-icon"][aria-selected="true"]'),
    ).not.toHaveCount(0);
  });
});
