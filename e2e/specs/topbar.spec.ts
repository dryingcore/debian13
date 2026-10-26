import { expect, test } from '../fixtures.ts';
import { DesktopPage } from '../pages/DesktopPage.ts';
import { SessionPage } from '../pages/SessionPage.ts';

test.describe('top bar @desktop', () => {
  test('toggles dark style from quick settings', async ({ os, page }) => {
    const desktop = new DesktopPage(page);
    await os.goto();
    await os.waitForDesktop();
    await desktop.openQuickSettings();
    const darkStyle = desktop.quickSettings.getByRole('button', { name: 'Estilo escuro' });
    const wasDark = (await darkStyle.getAttribute('aria-pressed')) === 'true';
    await darkStyle.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', wasDark ? 'light' : 'dark');
  });

  test('locks and unlocks the session from the power menu', async ({ os, page }) => {
    const desktop = new DesktopPage(page);
    const session = new SessionPage(page);
    await os.goto();
    await os.waitForDesktop();
    await desktop.openQuickSettings();
    await desktop.quickSettings.getByRole('button', { name: 'Bloquear' }).click();
    await expect(os.sessionRoot).toHaveAttribute('data-session-state', 'locked');
    await session.lock.click();
    await os.waitForDesktop();
  });

  test('shows the calendar with today highlighted', async ({ os, page }) => {
    await os.goto();
    await os.waitForDesktop();
    await page.getByRole('button', { name: 'Calendário e notificações' }).click();
    await expect(page.locator('td[aria-current="date"]')).toHaveText(String(new Date().getDate()));
  });
});
