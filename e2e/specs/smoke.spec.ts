import { expect, test } from '../fixtures.ts';

test('serves the OS over HTTPS with the Debian title', async ({ os, page }) => {
  await os.goto();
  await expect(page).toHaveTitle('Debian');
  await expect(os.sessionRoot).toBeAttached();
});

test.describe('in English', () => {
  test.use({ locale: 'en-US' });

  test('applies the detected locale to <html lang>', async ({ os, page }) => {
    await os.goto();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });
});
