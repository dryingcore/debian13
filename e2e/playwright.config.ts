import { defineConfig, devices } from '@playwright/test';

const isCI = Boolean(process.env['CI']);

/**
 * Runs inside the Playwright container sharing Caddy's network namespace, so
 * https://os.localhost (always loopback for browsers) reaches the production build.
 * Tags: `@mobile` specs run only on the mobile project, `@desktop` only on desktop projects.
 */
export default defineConfig({
  testDir: './specs',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'artifacts/playwright-report' }]],
  outputDir: 'artifacts/test-results',
  use: {
    baseURL: process.env['BASE_URL'] ?? 'https://os.localhost',
    ignoreHTTPSErrors: true,
    locale: 'pt-BR',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium-desktop',
      grepInvert: /@mobile/,
      use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } },
    },
    {
      name: 'firefox-desktop',
      grepInvert: /@mobile/,
      use: { ...devices['Desktop Firefox'], viewport: { width: 1280, height: 800 } },
    },
    {
      name: 'chromium-mobile',
      grepInvert: /@desktop/,
      use: { ...devices['Pixel 7'] },
    },
  ],
});
