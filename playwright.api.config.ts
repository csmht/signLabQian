import { defineConfig } from "@playwright/test";
import { API_BASE_URL } from "./playwright.shared";

export default defineConfig({
  testDir: "./tests/api",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [["html", { open: "never", outputFolder: "playwright-report/api" }]],
  outputDir: "test-results/api",
  timeout: 15_000,
  expect: {
    timeout: 5_000,
  },
  use: {
    baseURL: API_BASE_URL,
    extraHTTPHeaders: {
      Accept: "application/json",
    },
  },
});
