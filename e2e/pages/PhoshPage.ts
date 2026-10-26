import type { Locator, Page } from '@playwright/test';

export class PhoshPage {
  readonly lock: Locator;
  readonly home: Locator;
  readonly bottomBar: Locator;
  readonly switcher: Locator;

  constructor(private readonly page: Page) {
    this.lock = page.getByTestId('phosh-lock');
    this.home = page.getByTestId('phosh-home');
    this.bottomBar = page.getByTestId('phosh-bottom-bar');
    this.switcher = page.getByTestId('phosh-switcher');
  }

  /** Quick vertical swipe over an element (negative dy = up). */
  async swipe(target: Locator, dy: number): Promise<void> {
    const box = await target.boundingBox();
    if (!box) throw new Error('swipe target not visible');
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    await this.page.mouse.move(x, y);
    await this.page.mouse.down();
    await this.page.mouse.move(x, y + dy, { steps: 5 });
    await this.page.mouse.up();
  }
}
