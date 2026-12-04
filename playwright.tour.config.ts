import { existsSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

// Cross-browser matrix for the 3D tour at `/`, against the static export in out/.
if (!existsSync("out/index.html")) {
  throw new Error(
    "Static export not found in out/. Run `npm run build` first.",
  );
}

const PORT = Number(process.env.E2E_PORT ?? 4173);
const gpuLaunch = {
  // The real GPU through ANGLE's D3D11 backend on Windows; software WebGL everywhere else (CI runs on Linux).
  args:
    process.platform === "win32"
      ? ["--use-angle=d3d11", "--ignore-gpu-blocklist", "--enable-gpu"]
      : ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
};

export default defineConfig({
  testDir: "src/tests/e2e",
  testMatch: "**/tour*.spec.ts",
  outputDir: "test-results/tour-matrix",
  fullyParallel: false,
  workers: 1,
  timeout: 180_000,
  expect: { timeout: 20_000 },
  reporter: "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
    actionTimeout: 20_000,
    navigationTimeout: 60_000,
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"], launchOptions: gpuLaunch },
    },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
    {
      name: "mobile-chrome",
      use: { ...devices["Pixel 7"], launchOptions: gpuLaunch },
    },
  ],
  webServer: {
    command: `npx serve out -l ${PORT} --no-port-switching --no-clipboard`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
});
