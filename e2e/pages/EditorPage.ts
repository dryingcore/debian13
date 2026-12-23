import type { Locator, Page } from '@playwright/test';

/** The CodeMirror-based Text Editor window. */
export class EditorPage {
  readonly window: Locator;
  readonly content: Locator;
  readonly preview: Locator;

  constructor(page: Page) {
    this.window = page.locator('section[data-app-id="text-editor"]').last();
    this.content = this.window.locator('.cm-content');
    this.preview = this.window.getByTestId('markdown-preview');
  }

  /** Tab buttons are named by their file (plus the unsaved marker, when dirty). */
  tab(name: string | RegExp): Locator {
    return this.window.getByTestId('editor-tab').filter({ hasText: name });
  }

  button(name: string | RegExp): Locator {
    return this.window.getByRole('button', { name, exact: typeof name === 'string' });
  }
}
