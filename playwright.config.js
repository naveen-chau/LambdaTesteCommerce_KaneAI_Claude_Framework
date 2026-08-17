require('dotenv').config();
const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  timeout: 45_000,
  expect: {
    timeout: 7_000,
  },
  reporter: process.env.CI
    ? [['html', { open: 'never' }], ['list'], ['github']]
    : [['html', { open: 'never' }], ['list']],
  use: {
    headless: true,
    baseURL: process.env.BASE_URL || 'https://ecommerce-playground.lambdatest.io',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 10_000,
    navigationTimeout: 30_000,
  },
  // All five projects are active. They were previously commented out here while the
  // README and package.json scripts already advertised them - that mismatch is fixed
  // by turning them on rather than by hiding the claim.
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    { name: 'tablet-chromium', use: { ...devices['iPad (gen 7)'] } },
    { name: 'mobile-webkit', use: { ...devices['iPhone 13'] } },
  ],
});
