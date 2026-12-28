import { defineConfig, devices } from '@playwright/test';

const PORT = 8766;
const baseURL = process.env.BASE_URL || `http://localhost:${PORT}`;

export default defineConfig({
  testDir: 'tests',
  testMatch: /.*\.spec\.ts/,
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }], ['allure-playwright']] : 'list',
  use: { baseURL, trace: 'off' },
  // Local runs use a server that behaves like GitHub Pages (serves 404.html for unknown paths).
  webServer: process.env.BASE_URL
    ? undefined
    : { command: 'npm run serve', url: baseURL, reuseExistingServer: !process.env.CI },
  projects: [
    { name: 'ui', testDir: 'tests/ui', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 780 } } },
    { name: 'api', testDir: 'tests/api' },
    // The saved pictures come from GitHub's computer, so their file names carry no system name.
    // Letters keep their own shapes there, instead of being adjusted to the settings of the computer.
    {
      name: 'visual', testDir: 'tests/visual', snapshotPathTemplate: '{testDir}/pictures/{arg}{ext}',
      use: { ...devices['Desktop Chrome'], launchOptions: { args: ['--font-render-hinting=none'] } },
    },
  ],
});
