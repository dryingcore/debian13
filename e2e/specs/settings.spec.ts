import { expect, test } from '../fixtures.ts';
import { DesktopPage } from '../pages/DesktopPage.ts';
import { SettingsPage } from '../pages/SettingsPage.ts';

test('appearance and language persist after reload, and restore defaults resets them @desktop', async ({
  os,
  page,
}) => {
  const settings = new SettingsPage(page);
  await os.goto();
  await os.waitForDesktop();
  await new DesktopPage(page).dockItem('settings').click();
  await expect(settings.window).toBeVisible();

  await settings.radio('Escuro').click();
  await settings.window.getByRole('radio', { name: 'Verde', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('html')).toHaveAttribute('style', /--accent-bg: #3a944a/);

  await settings.openPage('Região e idioma');
  await settings.radio('English').click();
  await expect(page.getByRole('button', { name: 'Activities' })).toBeVisible();

  await page.reload();
  await os.waitForDesktop();
  await expect(page.getByRole('button', { name: 'Activities' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

  await new DesktopPage(page).dockItem('settings').click();
  await settings.openPage('Privacy');
  await settings.window.getByRole('button', { name: 'Restore Defaults' }).click();
  await page
    .getByRole('dialog', { name: 'Restore defaults?' })
    .getByRole('button', { name: 'Restore Defaults' })
    .click();
  await page.waitForEvent('load');
  await os.waitForDesktop();
  await expect(page.getByRole('button', { name: 'Atividades' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('settings open as a list on phones @mobile', async ({ os, page }) => {
  await os.goto();
  await os.waitForDesktop();
  await page.getByTestId('phosh-home').getByRole('button', { name: 'Configurações' }).click();
  const settings = new SettingsPage(page);
  await settings.openPage('Sistema');
  await expect(settings.window.getByRole('list', { name: 'Sobre' })).toContainText(
    'Debian GNU/Linux 13 (trixie)',
  );
  await settings.window.getByRole('button', { name: 'Voltar' }).click();
  await expect(settings.window.getByRole('navigation')).toBeVisible();
});
