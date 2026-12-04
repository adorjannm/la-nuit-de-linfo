import { defineConfig, devices } from "@playwright/test";

// Build the static export and run its preview on E2E_PORT (default 4173) before running this matrix.
const PORT = Number(process.env.E2E_PORT ?? 4173);

// Real GPU for WebGL in the Chromium projects.
const chromiumLaunch = {
  // The real GPU through ANGLE's D3D11 backend on Windows; software WebGL everywhere else (CI runs on Linux).
  args:
    process.platform === "win32"
      ? ["--use-angle=d3d11", "--ignore-gpu-blocklist", "--enable-gpu"]
      : ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
};

export default defineConfig({
  testDir: "src/tests/e2e",
  testMatch: "**/walkthrough.spec.ts",
  outputDir: "test-results/walkthrough-matrix",
  workers: 1,
  // Allow time for WebGL initialization and transitions on busy test hosts.
  timeout: 60_000,
  expect: { timeout: 12_000 },
  reporter: "list",
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "chrome",
      use: {
        ...devices["Desktop Chrome"],
        channel: "chrome",
        launchOptions: chromiumLaunch,
      },
    },
    {
      name: "edge",
      use: {
        ...devices["Desktop Edge"],
        channel: "msedge",
        launchOptions: chromiumLaunch,
      },
    },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "safari-webkit", use: { ...devices["Desktop Safari"] } },
    {
      name: "mobile-chrome",
      use: {
        ...devices["Pixel 7"],
        channel: "chrome",
        launchOptions: chromiumLaunch,
      },
    },
    { name: "mobile-safari-webkit", use: { ...devices["iPhone 15"] } },
  ],
});
