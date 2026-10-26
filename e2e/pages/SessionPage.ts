import type { Locator, Page } from '@playwright/test';

export class SessionPage {
  readonly grub: Locator;
  readonly plymouth: Locator;
  readonly login: Locator;
  readonly lock: Locator;
  readonly poweredOff: Locator;

  constructor(private readonly page: Page) {
    this.grub = page.getByTestId('grub');
    this.plymouth = page.getByTestId('plymouth');
    this.login = page.getByTestId('login-screen');
    this.lock = page.getByTestId('lock-screen');
    this.poweredOff = page.getByTestId('powered-off');
  }

  async logIn(): Promise<void> {
    await this.login.getByRole('button', { name: /Entrar|Log In/ }).click();
  }
}
