import { existsSync } from 'node:fs';
import { defineConfig, devices } from '@playwright/test';

// E2E runs against the static export, not the dev server. Build first: `npm run build`.
if (!existsSync('out/index.html')) {
  throw new Error('Static export not found in out/. Run `npm run build` before `npm run test:e2e`.');
}

const PORT = 4173;

export default defineConfig({
  testDir: 'src/tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: `npx serve out -l ${PORT} --no-port-switching --no-clipboard`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
});
