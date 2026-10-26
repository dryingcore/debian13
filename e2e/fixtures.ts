import { test as base } from '@playwright/test';
import { OsPage } from './pages/OsPage.ts';

/** Every test gets a fresh browser context, so IndexedDB starts empty. */
export const test = base.extend<{ os: OsPage }>({
  os: async ({ page }, use) => {
    await use(new OsPage(page));
  },
});

export { expect } from '@playwright/test';
