import type { Locator, Page } from '@playwright/test';

export class SettingsPage {
  readonly window: Locator;

  constructor(private readonly page: Page) {
    this.window = page.locator('section[data-app-id="settings"]');
  }

  async openPage(name: string | RegExp): Promise<void> {
    await this.window.getByRole('navigation').getByRole('button', { name }).click();
  }

  radio(name: string | RegExp): Locator {
    return this.window.getByRole('radio', { name });
  }
}
