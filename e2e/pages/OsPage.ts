import { expect, type Locator, type Page } from '@playwright/test';

export interface GotoOptions {
  /** Defaults to true: most specs start at the desktop. */
  bootSkip?: boolean;
  open?: string;
  path?: string;
  /** Let "Sobre mim" open on the first visit (default false: most specs want an empty desktop). */
  welcome?: boolean;
}

export class OsPage {
  readonly page: Page;
  readonly sessionRoot: Locator;

  constructor(page: Page) {
    this.page = page;
    this.sessionRoot = page.getByTestId('session-root');
  }

  async goto(options: GotoOptions = {}): Promise<void> {
    const params = new URLSearchParams();
    if (options.bootSkip ?? true) params.set('boot', 'skip');
    if (options.open) params.set('open', options.open);
    if (options.path) params.set('path', options.path);
    if (!options.welcome) params.set('welcome', '0');
    const query = params.toString();
    await this.page.goto(query ? `/?${query}` : '/');
  }

  async waitForDesktop(): Promise<void> {
    await expect(this.sessionRoot).toHaveAttribute('data-session-state', 'desktop');
  }
}
