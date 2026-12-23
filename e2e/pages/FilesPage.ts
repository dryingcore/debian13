import type { Locator, Page } from '@playwright/test';

/** Files windows (several may be open; defaults to the focused/last one). */
export class FilesPage {
  readonly window: Locator;
  readonly items: Locator;

  constructor(page: Page, index = -1) {
    const windows = page.locator('[data-app-id="files"]');
    this.window = index === -1 ? windows.last() : windows.nth(index);
    this.items = this.window.getByTestId('file-item');
  }

  item(name: string): Locator {
    return this.window.locator(`[data-testid="file-item"][data-name="${name}"]`);
  }

  async openPlace(label: string | RegExp): Promise<void> {
    await this.window.getByRole('navigation').getByRole('button', { name: label }).click();
  }
}
