import { defineConfig, devices } from '@playwright/test';

// Build the static export and run its preview on port 4173 before running this matrix.
// Software rendering keeps the branded Chromium projects usable on headless hosts.
const chromiumLaunch = {
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
};

export default defineConfig({
  testDir: 'src/tests/e2e',
  testMatch: ['**/walkthrough.spec.ts', '**/ferencvaros.spec.ts'],
  outputDir: 'test-results/walkthrough-matrix',
  workers: 1,
  // Allow time for software WebGL initialization and transitions on busy test hosts.
  timeout: 60_000,
  expect: { timeout: 12_000 },
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:4173',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chrome',
      use: { ...devices['Desktop Chrome'], channel: 'chrome', launchOptions: chromiumLaunch },
    },
    {
      name: 'edge',
      use: { ...devices['Desktop Edge'], channel: 'msedge', launchOptions: chromiumLaunch },
    },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'safari-webkit', use: { ...devices['Desktop Safari'] } },
    {
      name: 'mobile-chrome',
      use: { ...devices['Pixel 7'], channel: 'chrome', launchOptions: chromiumLaunch },
    },
    { name: 'mobile-safari-webkit', use: { ...devices['iPhone 15'] } },
  ],
});
