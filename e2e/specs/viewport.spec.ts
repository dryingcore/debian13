import { expect, test } from '../fixtures.ts';
import { WindowPage } from '../pages/WindowPage.ts';

test('windows stay reachable when the browser window shrinks @desktop', async ({ os, page }) => {
  await os.goto({ open: 'files' });
  await os.waitForDesktop();
  const files = new WindowPage(page, 'files');
  await expect(files.frame).toBeVisible();
  await files.dragTitleTo({ x: 1150, y: 500 });

  // 800px keeps the desktop shell (below 768px the phone shell takes over).
  await page.setViewportSize({ width: 800, height: 600 });
  const header = await files.header.boundingBox();
  expect(header).not.toBeNull();
  expect((header?.x ?? 0) + 48).toBeLessThanOrEqual(800);
  expect((header?.y ?? 0) + (header?.height ?? 0)).toBeLessThanOrEqual(600);
  await files.header.click({ position: { x: 20, y: 20 } });
  await expect(files.frame).toHaveAttribute('data-focused', 'true');
});
