import { expect, test } from '../fixtures.ts';
import { SessionPage } from '../pages/SessionPage.ts';

test('boots through GRUB and Plymouth to the login screen and the desktop @desktop', async ({
  os,
  page,
}) => {
  const session = new SessionPage(page);
  // GRUB and Plymouth are on screen for about a second each, less than a slow page load can
  // take, so record every boot screen as it mounts and check the sequence afterwards.
  await page.addInitScript(() => {
    const seen: string[] = [];
    (window as unknown as { bootScreens: string[] }).bootScreens = seen;
    new MutationObserver(() => {
      for (const id of ['grub', 'plymouth', 'login-screen']) {
        const element = document.querySelector(`[data-testid="${id}"]`);
        if (!element || seen.at(-1)?.startsWith(id)) continue;
        seen.push(id === 'grub' ? `grub:${element.textContent}` : id);
      }
    }).observe(document, { childList: true, subtree: true });
  });
  await os.goto({ bootSkip: false });
  await expect(session.login).toBeVisible();
  const screens = await page.evaluate(
    () => (window as unknown as { bootScreens: string[] }).bootScreens,
  );
  expect(screens.map((screen) => screen.split(':')[0])).toEqual([
    'grub',
    'plymouth',
    'login-screen',
  ]);
  expect(screens[0]).toContain('*Debian GNU/Linux');
  await expect(session.login.getByRole('heading', { name: 'Gabriel Antunes Rocha' })).toBeVisible();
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
