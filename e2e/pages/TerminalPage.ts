import { expect, type Locator, type Page } from '@playwright/test';

/** The xterm.js Terminal window (last one when several are open). */
export class TerminalPage {
  readonly window: Locator;
  readonly screen: Locator;

  constructor(private readonly page: Page) {
    this.window = page.locator('section[data-app-id="terminal"]').last();
    this.screen = this.window.getByTestId('terminal');
  }

  /** Visible text of the terminal rows. */
  get output(): Locator {
    return this.screen.locator('.xterm-rows');
  }

  /** Types a command line, presses Enter and waits until the shell finished running it. */
  async run(line: string): Promise<void> {
    const before = Number(await this.screen.getAttribute('data-commands'));
    await this.screen.click();
    await this.page.keyboard.type(line);
    await this.page.keyboard.press('Enter');
    await expect(this.screen).toHaveAttribute('data-commands', String(before + 1));
  }
}
