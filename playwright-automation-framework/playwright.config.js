const { defineConfig, devices } = require('@playwright/test');
const path = require('path');
const env = require('./config/environment.config');
const testCfg = require('./config/test.config');

module.exports = defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: testCfg.retries,
  workers: testCfg.workers,
  timeout: testCfg.timeout,
  expect: { timeout: testCfg.expectTimeout },
  reporter: [
    ['list'],
    ['html', { outputFolder: 'reports/html', open: 'never' }],
    ['junit', { outputFile: 'reports/junit/results.xml' }],
  ],
  use: {
    baseURL: env.baseUrl,
    trace: testCfg.trace,
    screenshot: testCfg.screenshot,
    video: testCfg.video,
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'mobile-chrome',
      use: { ...devices['Pixel 7'] },
    },
  ],
  outputDir: path.join(__dirname, 'test-results'),
});