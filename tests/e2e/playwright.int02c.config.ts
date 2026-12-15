import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './int02c',
  outputDir: './test-results/int02c',
  use: { baseURL: process.env.APP_BASE_URL ?? 'http://127.0.0.1:3111' },
});
