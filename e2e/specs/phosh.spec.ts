import { expect, test } from '../fixtures.ts';
import { PhoshPage } from '../pages/PhoshPage.ts';

test('phone shell: unlock, open an app full screen, switch and close it @mobile', async ({
  os,
  page,
}) => {
  const phosh = new PhoshPage(page);
  await os.goto({ bootSkip: false });
  await expect(phosh.lock).toBeVisible({ timeout: 10_000 });
  await phosh.swipe(phosh.lock, -300);
  await os.waitForDesktop();
  await expect(phosh.home).toBeVisible();

  await phosh.home.getByRole('button', { name: 'Arquivos' }).click();
  const files = page.locator('section[data-app-id="files"]');
  await expect(files).toBeVisible();
  const viewport = page.viewportSize();
  const box = await files.boundingBox();
  expect(box?.y).toBe(28);
  expect(box?.width).toBe(viewport?.width);
  expect(Math.round(box?.height ?? 0)).toBe((viewport?.height ?? 0) - 28 - 32);

  await phosh.bottomBar.getByRole('button', { name: 'Aplicativos abertos' }).click();
  await expect(phosh.switcher).toBeVisible();
  const cards = phosh.switcher.locator('[data-testid^="phosh-card-"]');
  await expect(cards).toHaveCount(1);
  await phosh.swipe(cards.first().getByRole('button').first(), -200);
  await expect(page.locator('section[data-app-id="files"]')).toHaveCount(0);
});

test('phone shell: quick settings drop down from the top bar @mobile', async ({ os, page }) => {
  await os.goto();
  await os.waitForDesktop();
  await page.getByRole('button', { name: 'Configurações rápidas' }).click();
  await expect(page.getByTestId('phosh-quick-settings')).toBeVisible();
  await page.getByTestId('phosh-quick-settings').getByRole('button', { name: 'Bloquear' }).click();
  await expect(new PhoshPage(page).lock).toBeVisible();
});
