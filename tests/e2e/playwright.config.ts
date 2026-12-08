import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright E2E + PWA + WCAG 2.1 Level AA Config (NFR-05, T04, T09, T10)
 */
export default defineConfig({
  testDir: './specs',
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  reporter: [['html', { open: 'never' }], ['list']],
  use: {
    baseURL: process.env.APP_BASE_URL ?? 'http://localhost:3000',
    channel: process.env.PLAYWRIGHT_BROWSER_CHANNEL,
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'mobile-chrome',
      use: { ...devices['Pixel 7'] }, // 360-430px Mobile-First PWA (NFR-01)
    },
    {
      name: 'desktop-chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
