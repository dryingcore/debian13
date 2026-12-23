import type { Locator, Page } from '@playwright/test';
import { expect, test } from '../fixtures.ts';
import { DesktopPage } from '../pages/DesktopPage.ts';
import { FilesPage } from '../pages/FilesPage.ts';
import { SettingsPage } from '../pages/SettingsPage.ts';

const HOME = '/home/gabriel';

function app(page: Page, appId: string): Locator {
  return page.locator(`section[data-app-id="${appId}"]`).last();
}

function notification(page: Page, text: string): Locator {
  return page.getByRole('status').filter({ hasText: text });
}

/** True once the canvas has dark (text) pixels: pdf.js actually painted the page. */
function hasInk(canvas: HTMLCanvasElement): boolean {
  if (canvas.width === 0 || canvas.height === 0) return false;
  const data = canvas.getContext('2d')?.getImageData(0, 0, canvas.width, canvas.height).data;
  if (!data) return false;
  for (let i = 0; i < data.length; i += 4) {
    if ((data[i + 3] ?? 0) > 0 && (data[i] ?? 255) < 128) return true;
  }
  return false;
}

test.describe('portfolio apps @desktop', () => {
  test('the first visit opens "Sobre mim" by itself, later visits do not', async ({ os, page }) => {
    await os.goto({ welcome: true });
    await os.waitForDesktop();
    const about = app(page, 'about');
    await expect(about.getByRole('heading', { level: 1 })).toHaveText('Gabriel Antunes Rocha');
    await expect(about).toContainText('Engenheiro de Software | Backend & Full Stack');
    await expect(about).toContainText('Tubarão – SC');

    await os.goto({ welcome: true });
    await os.waitForDesktop();
    await expect(new DesktopPage(page).dockItem('files')).toBeVisible();
    // Give the welcome hook a chance to (wrongly) fire before asserting it did not.
    await page.waitForTimeout(500);
    await expect(page.locator('section[data-app-id="about"]')).toHaveCount(0);
  });

  test('Projects filters by technology and shows details without pending link buttons', async ({
    os,
    page,
  }) => {
    await os.goto({ open: 'projects' });
    await os.waitForDesktop();
    const projects = app(page, 'projects');
    await projects
      .getByRole('group', { name: 'Filtrar por tecnologia' })
      .getByRole('button', { name: 'TypeScript', exact: true })
      .click();
    await expect(projects.getByRole('button', { name: 'GHZLog' })).toBeVisible();
    await expect(projects.getByRole('button', { name: 'Cibloir' })).toHaveCount(0);

    await projects.getByRole('button', { name: 'GHZLog' }).click();
    await expect(projects.getByRole('heading', { level: 1 })).toHaveText('GHZLog');
    await expect(projects.getByRole('link', { name: /Abrir demo|Ver código/ })).toHaveCount(0);

    await projects.getByRole('button', { name: 'Abrir pasta' }).click();
    const files = new FilesPage(page);
    await expect(files.window).toHaveAttribute('aria-label', 'ghzlog');
    await expect(files.item('README.md')).toBeVisible();
  });

  test('the CV opens from the desktop and renders, or says it is unavailable', async ({
    os,
    page,
  }) => {
    // The viewer says whether this build has the CV (packages/content/private/ is absent in CI).
    await os.goto({ open: 'document-viewer', path: `${HOME}/Documents/Gabriel_Rocha_CV.pdf` });
    await os.waitForDesktop();
    const viewer = app(page, 'document-viewer').getByTestId('document-viewer');
    await expect(viewer).toHaveAttribute('data-cv-available', /^(true|false)$/);
    const available = (await viewer.getAttribute('data-cv-available')) === 'true';
    const cvIcon = page.getByTestId('desktop-icon').filter({ hasText: 'Currículo' });

    if (available) {
      await expect(viewer).toContainText('Página 1 de');
      const canvas = viewer.getByTestId('pdf-page');
      await expect.poll(() => canvas.evaluate(hasInk), { timeout: 15_000 }).toBe(true);

      await cvIcon.dblclick();
      await expect(page.locator('section[data-app-id="document-viewer"]')).toHaveCount(2);
      await expect(app(page, 'document-viewer')).toContainText('Página 1 de');
    } else {
      await expect(viewer).toContainText('Currículo indisponível');
      await expect(
        page.getByTestId('desktop-icon').filter({ hasText: 'Pasta pessoal' }),
      ).toBeVisible();
      await expect(cvIcon).toHaveCount(0);
    }
  });

  test('Image viewer browses the folder and sets the wallpaper', async ({ os, page }) => {
    await os.goto({
      open: 'image-viewer',
      path: `${HOME}/Pictures/Wallpapers/ceratopsian-1920x1080.svg`,
    });
    await os.waitForDesktop();
    const viewer = app(page, 'image-viewer');
    const image = viewer.getByTestId('image-viewer-image');
    await expect(image).toHaveAttribute('alt', 'ceratopsian-1920x1080.svg');
    await viewer.getByRole('button', { name: 'Imagem anterior' }).click();
    await expect(image).toHaveAttribute('alt', 'ceratopsian-1080x2160.svg');

    const wallpaper = page.getByTestId('wallpaper');
    await expect(wallpaper).toHaveAttribute('style', /blob:/);
    const before = await wallpaper.getAttribute('style');
    await viewer.getByRole('button', { name: 'Definir como plano de fundo' }).click();
    await expect(notification(page, 'Plano de fundo alterado')).toBeVisible();
    await expect(wallpaper).not.toHaveAttribute('style', before ?? '');
  });

  test('Contact copies the e-mail address', async ({ os, page, context, browserName }) => {
    const chromium = browserName === 'chromium';
    if (chromium) await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await os.goto({ open: 'contact' });
    await os.waitForDesktop();
    const contact = app(page, 'contact');
    await expect(contact.getByRole('link', { name: 'lein0rb4g@gmail.com' })).toBeVisible();
    await contact.getByRole('button', { name: 'Copiar e-mail' }).click();
    await expect(notification(page, 'E-mail copiado')).toBeVisible();
    if (chromium) {
      expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('lein0rb4g@gmail.com');
    }
  });

  test('portfolio texts follow the system language', async ({ os, page }) => {
    await os.goto({ open: 'about' });
    await os.waitForDesktop();
    const about = app(page, 'about');
    await expect(about).toContainText('Engenheiro de Software | Backend & Full Stack');

    const dock = new DesktopPage(page);
    await dock.dockItem('settings').click();
    const settings = new SettingsPage(page);
    await settings.openPage('Região e idioma');
    await settings.radio('English').click();
    await expect(page.getByRole('button', { name: 'Activities' })).toBeVisible();

    // "Sobre mim" was already open: it re-renders in English without being reopened.
    await expect(about).toContainText('Software Engineer | Backend & Full Stack');
    await expect(about).toContainText('Backend-focused software engineer');
    await expect(about.getByRole('heading', { name: 'Experience' })).toBeVisible();

    await dock.dockItem('projects').click();
    await expect(app(page, 'projects')).toContainText('AI-assisted B2B prospecting for France');
  });
});
