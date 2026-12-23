import { expect, test } from '../fixtures.ts';
import { DesktopPage } from '../pages/DesktopPage.ts';
import { EditorPage } from '../pages/EditorPage.ts';
import { FilesPage } from '../pages/FilesPage.ts';
import { TerminalPage } from '../pages/TerminalPage.ts';

const ABOUT_MD = '/home/gabriel/Documents/Sobre mim.md';

test.describe('terminal and editor @desktop', () => {
  test('the terminal runs commands against the real file system', async ({ os, page }) => {
    await os.goto({ open: 'terminal' });
    await os.waitForDesktop();
    const terminal = new TerminalPage(page);
    await expect(terminal.output).toContainText('gabriel@debian:~$');

    await terminal.run('ls ~');
    await expect(terminal.output).toContainText('Documents');
    await expect(terminal.output).toContainText('Projects');

    await terminal.run('cat ~/Documents/About\\ me.md | head -n 1');
    await expect(terminal.output).toContainText('# Gabriel Antunes Rocha');

    await terminal.run('python3');
    await expect(terminal.output).toContainText('python3: não disponível neste shell simulado');

    await terminal.run('clear');
    await terminal.run('neofetch');
    await expect(terminal.output).toContainText('Debian GNU/Linux 13');

    // The open session follows a language switch made from inside it.
    await terminal.run('lang en');
    await terminal.run('nada');
    await expect(terminal.output).toContainText('nada: command not found');
    await terminal.run('lang pt');

    await terminal.run('touch x.txt');
    await terminal.run('open about');
    await expect(page.locator('section[data-app-id="about"]')).toBeVisible();

    await new DesktopPage(page).dockItem('files').click();
    await expect(new FilesPage(page).item('x.txt')).toBeVisible();
  });

  test('the editor saves a Markdown file, previews it and reopens the saved text', async ({
    os,
    page,
  }) => {
    await os.goto({ open: 'text-editor', path: ABOUT_MD });
    await os.waitForDesktop();
    const editor = new EditorPage(page);
    await expect(editor.tab('Sobre mim.md')).toBeVisible();
    await expect(editor.content).toContainText('Gabriel Antunes Rocha');

    await editor.content.click();
    await page.keyboard.press('Control+End');
    // insertText: Firefox drops characters when keystrokes are typed fast into CodeMirror.
    await page.keyboard.press('Enter');
    await page.keyboard.press('Enter');
    await page.keyboard.insertText('## Nota do teste');
    await page.keyboard.press('Enter');
    await expect(editor.tab(/Sobre mim\.md/).getByLabel('Alterações não salvas')).toBeVisible();
    await page.keyboard.press('Control+s');
    await expect(
      page.getByRole('status').filter({ hasText: '“Sobre mim.md” salvo' }),
    ).toBeVisible();
    await expect(editor.tab(/Sobre mim\.md/).getByLabel('Alterações não salvas')).toHaveCount(0);

    await editor.button('Pré-visualização').click();
    await expect(editor.preview.getByRole('heading', { name: 'Nota do teste' })).toBeVisible();

    await os.goto({ open: 'text-editor', path: ABOUT_MD });
    await os.waitForDesktop();
    await expect(new EditorPage(page).content).toContainText('Nota do teste');
  });
});
