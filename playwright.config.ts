import { existsSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

// E2E runs against the static export, not the dev server. Build first: `npm run build`.
if (!existsSync("out/index.html")) {
  throw new Error(
    "Static export not found in out/. Run `npm run build` before `npm run test:e2e`.",
  );
}

const PORT = Number(process.env.E2E_PORT ?? 4173);

// Real GPU for WebGL: the tour's canvas is too heavy for software rendering on the team laptops.
const gpuLaunch = {
  // The real GPU through ANGLE's D3D11 backend on Windows; software WebGL everywhere else (CI runs on Linux).
  args:
    process.platform === "win32"
      ? ["--use-angle=d3d11", "--ignore-gpu-blocklist", "--enable-gpu"]
      : ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
};

export default defineConfig({
  testDir: "src/tests/e2e",
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"], launchOptions: gpuLaunch },
    },
    {
      name: "mobile",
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
