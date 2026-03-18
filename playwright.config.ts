import { defineConfig, devices } from "@playwright/test";
import { FRONTEND_BASE_URL, FRONTEND_PORT } from "./playwright.shared";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [["html", { open: "never", outputFolder: "playwright-report/mock" }]],
  outputDir: "test-results/mock",
  timeout: 15_000,
  expect: {
    timeout: 5_000,
  },
  use: {
    baseURL: FRONTEND_BASE_URL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    headless: true,
    actionTimeout: 5_000,
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: `pnpm dev --port ${FRONTEND_PORT}`,
    url: `${FRONTEND_BASE_URL}/`,
    reuseExistingServer: true,
    timeout: 120 * 1000,
  },
});
