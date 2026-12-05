import { defineConfig } from "@playwright/test";

// Playwright 1.65.2 wants chromium-1255, but the download fails in this
// VM; the cached chromium-1248 (browser-use venv) is used instead.
const CHROMIUM_1248 = `${process.env.HOME}/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome`;

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  workers: 1,
  retries: 1,
  reporter: "list",
  use: {
    baseURL: process.env.BASE_URL || "http://localhost:3000",
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: {
        browserName: "chromium",
        launchOptions: { executablePath: CHROMIUM_1248 },
      },
    },
    {
      name: "mobile-375",
      use: {
        browserName: "chromium",
        launchOptions: { executablePath: CHROMIUM_1248 },
        viewport: { width: 375, height: 667 },
        isMobile: true,
        hasTouch: true,
        deviceScaleFactor: 2,
      },
    },
  ],
  webServer: {
    command: "npm run dev",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
