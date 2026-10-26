import type { Locator, Page } from '@playwright/test';

export class DesktopPage {
  readonly topBar: Locator;
  readonly systemMenuButton: Locator;
  readonly quickSettings: Locator;

  constructor(private readonly page: Page) {
    this.topBar = page.getByTestId('desktop-shell').locator('header').first();
    this.systemMenuButton = page.getByRole('button', { name: /Menu do sistema|System menu/ });
    this.quickSettings = page.getByRole('dialog', { name: /Menu do sistema|System menu/ });
  }

  async openQuickSettings(): Promise<void> {
    await this.systemMenuButton.click();
  }

  dockItem(appId: string): Locator {
    return this.page.getByTestId(`dock-item-${appId}`);
  }
}
