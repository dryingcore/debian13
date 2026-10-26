import { expect, test } from '../fixtures.ts';
import { DesktopPage } from '../pages/DesktopPage.ts';
import { WindowPage } from '../pages/WindowPage.ts';

test.describe('windows @desktop', () => {
  test('open, move, snap, minimize and close from the dock', async ({ os, page }) => {
    const desktop = new DesktopPage(page);
    await os.goto();
    await os.waitForDesktop();

    await desktop.dockItem('files').click();
    const files = new WindowPage(page, 'files');
    await expect(files.frame).toBeVisible();
    await expect(files.frame).toHaveAttribute('data-focused', 'true');
    await expect(desktop.dockItem('files')).toHaveAttribute('data-running', 'true');

    const start = await files.box();
    const header = await files.header.boundingBox();
    if (!header) throw new Error('no header');
    await files.dragTitleTo({
      x: header.x + header.width / 2 - 200,
      y: header.y + header.height / 2 + 40,
    });
    const moved = await files.box();
    expect(Math.round(moved.x)).toBe(Math.round(start.x) - 200);
    expect(Math.round(moved.y)).toBe(Math.round(start.y) + 40);

    await files.dragTitleTo({ x: 640, y: 34 });
    await expect(files.frame).toHaveAttribute('data-state', 'maximized');

    await files.dragTitleTo({ x: 2, y: 300 });
    await expect(files.frame).toHaveAttribute('data-state', 'tiledLeft');

    await files.button(/Minimizar/).click();
    await expect(files.frame).toBeHidden();
    await desktop.dockItem('files').click();
    await expect(files.frame).toBeVisible();

    await files.button(/Fechar/).click();
    await expect(page.locator('section[data-app-id="files"]')).toHaveCount(0);
    await expect(desktop.dockItem('files')).toHaveAttribute('data-running', 'false');
  });

  test('double clicking the title bar toggles maximize', async ({ os, page }) => {
    await os.goto();
    await os.waitForDesktop();
    await new DesktopPage(page).dockItem('files').click();
    const files = new WindowPage(page, 'files');
    await files.header.dblclick({ position: { x: 300, y: 20 } });
    await expect(files.frame).toHaveAttribute('data-state', 'maximized');
    await files.header.dblclick({ position: { x: 300, y: 20 } });
    await expect(files.frame).toHaveAttribute('data-state', 'normal');
  });
});
