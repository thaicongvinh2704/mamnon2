import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 45_000,
  expect: {
    timeout: 7_000,
  },
  fullyParallel: false,
  workers: 1,
  reporter: [['list'], ['html', { outputFolder: 'qa/playwright-report', open: 'never' }]],
  use: {
    baseURL: process.env.MAMNON_BASE_URL || 'http://localhost/mamnon2/',
    browserName: 'chromium',
    channel: 'chrome',
    viewport: { width: 390, height: 844 },
    actionTimeout: 7_000,
    navigationTimeout: 20_000,
    trace: 'retain-on-failure',
  },
});

