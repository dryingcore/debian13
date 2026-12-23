import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect, test } from '../fixtures.ts';
import { SessionPage } from '../pages/SessionPage.ts';

async function expectNoSeriousViolations(page: Page) {
  // Fades (overview, popovers) would make axe measure contrast mid-animation on slow runners.
  // Infinite ones (blinking cursors, spinners) never finish and are ignored.
  await page.waitForFunction(() =>
    document
      .getAnimations()
      .every(
        (animation) =>
          animation.playState !== 'running' ||
          animation.effect?.getComputedTiming().iterations === Infinity,
      ),
  );
  const results = await new AxeBuilder({ page }).analyze();
  const serious = results.violations.filter(
    (v) => v.impact === 'serious' || v.impact === 'critical',
  );
  expect(
    serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`),
  ).toEqual([]);
}

test.describe('accessibility @desktop', () => {
  // Each axe pass takes several seconds in Firefox; some tests run three of them.
  test.describe.configure({ timeout: 90_000 });

  test('login screen', async ({ os, page }) => {
    await os.goto({ bootSkip: false });
    await expect(new SessionPage(page).login).toBeVisible({ timeout: 10_000 });
    await expectNoSeriousViolations(page);
  });

  test('desktop with Files open, overview and Settings', async ({ os, page }) => {
    await os.goto({ open: 'files' });
    await os.waitForDesktop();
    await expect(page.locator('section[data-app-id="files"]')).toBeVisible();
    await expectNoSeriousViolations(page);

    await page.keyboard.press('Alt+F1');
    await expect(page.getByTestId('activities-overview')).toBeVisible();
    await expectNoSeriousViolations(page);
    await page.keyboard.press('Escape');

    await page.getByTestId('dock-item-settings').click();
    await expect(page.locator('section[data-app-id="settings"]')).toBeVisible();
    await expectNoSeriousViolations(page);
  });

  const apps: readonly { appId: string; path?: string }[] = [
    { appId: 'about' },
    { appId: 'projects' },
    { appId: 'contact' },
    { appId: 'terminal' },
    { appId: 'text-editor', path: '/home/gabriel/Documents/Sobre mim.md' },
    { appId: 'image-viewer', path: '/home/gabriel/Pictures/Wallpapers/ceratopsian-1920x1080.svg' },
  ];
  for (const { appId, path } of apps) {
    test(`portfolio app: ${appId}`, async ({ os, page }) => {
      await os.goto(path ? { open: appId, path } : { open: appId });
      await os.waitForDesktop();
      await expect(page.locator(`section[data-app-id="${appId}"]`)).toBeVisible();
      await expectNoSeriousViolations(page);
    });
  }
});

test('phone home screen @mobile', async ({ os, page }) => {
  await os.goto();
  await os.waitForDesktop();
  await expect(page.getByTestId('phosh-home')).toBeVisible();
  await expectNoSeriousViolations(page);
});
