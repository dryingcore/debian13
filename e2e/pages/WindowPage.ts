import { expect, type Locator, type Page } from '@playwright/test';

/** A window frame located by app id (last one when several are open). */
export class WindowPage {
  readonly frame: Locator;
  readonly header: Locator;

  constructor(
    private readonly page: Page,
    appId: string,
  ) {
    this.frame = page.locator(`section[data-app-id="${appId}"]`).last();
    this.header = this.frame.locator('header').first();
  }

  async box() {
    const box = await this.frame.boundingBox();
    expect(box).not.toBeNull();
    return box ?? { x: 0, y: 0, width: 0, height: 0 };
  }

  /** Drags the title bar from its centre by (dx, dy) or to an absolute point. */
  async dragTitleTo(target: { x: number; y: number }): Promise<void> {
    const header = await this.header.boundingBox();
    if (!header) throw new Error('window header not visible');
    await this.page.mouse.move(header.x + header.width / 2, header.y + header.height / 2);
    await this.page.mouse.down();
    await this.page.mouse.move(target.x, target.y, { steps: 12 });
    await this.page.mouse.up();
  }

  button(name: RegExp): Locator {
    return this.header.getByRole('button', { name });
  }
}
