import { expect, test } from '../fixtures.ts';
import { SessionPage } from '../pages/SessionPage.ts';

test('boots through GRUB and Plymouth to the login screen and the desktop @desktop', async ({
  os,
  page,
}) => {
  const session = new SessionPage(page);
  await os.goto({ bootSkip: false });
  await expect(session.grub).toBeVisible();
  await expect(session.grub.getByText('*Debian GNU/Linux')).toBeVisible();
  await expect(session.plymouth).toBeVisible();
  await expect(session.login).toBeVisible();
  await expect(session.login.getByRole('heading', { name: 'Gabriel Rocha' })).toBeVisible();
  await session.logIn();
  await os.waitForDesktop();

  // Returning visitors skip the boot animation (system.bootAnimation = first-visit).
  await page.reload();
  await expect(os.sessionRoot).toHaveAttribute('data-session-state', 'login');
  await expect(session.grub).toHaveCount(0);
});

test('skips the boot with ?boot=skip', async ({ os }) => {
  await os.goto();
  await os.waitForDesktop();
});
