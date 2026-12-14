import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './int02b',
  outputDir: './test-results/int02b',
  use: {
    baseURL: process.env.APP_BASE_URL ?? 'http://127.0.0.1:3111',
    channel: process.env.PLAYWRIGHT_BROWSER_CHANNEL,
  },
});
