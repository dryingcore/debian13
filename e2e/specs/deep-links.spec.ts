import { expect, test } from '../fixtures.ts';

test('?open=files&path= opens Files at that folder and cleans the URL', async ({ os, page }) => {
  await os.goto({ open: 'files', path: '/home/gabriel/Pictures/Wallpapers' });
  await os.waitForDesktop();
  const files = page.locator('section[data-app-id="files"]');
  await expect(files).toHaveAttribute('aria-label', 'Wallpapers');
  await expect(files.locator('[data-name="ceratopsian-1920x1080.svg"]')).toBeVisible();
  await expect(page).toHaveURL(/\/$/);
});

test('?open=settings&path=system opens that settings page', async ({ os, page }) => {
  await os.goto({ open: 'settings', path: 'system' });
  await os.waitForDesktop();
  await expect(
    page.locator('section[data-app-id="settings"]').getByRole('heading', { name: 'Sistema' }),
  ).toBeVisible();
});

test('unknown apps in deep links show a notification', async ({ os, page }) => {
  await os.goto({ open: 'nao-existe' });
  await os.waitForDesktop();
  await expect(page.getByRole('status').filter({ hasText: 'nao-existe' })).toBeVisible();
});
