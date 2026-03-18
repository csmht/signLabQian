import { defineConfig } from "@playwright/test";
import { API_BASE_URL } from "./playwright.shared";

export default defineConfig({
  testDir: "./tests/api-interactions",
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: [["html", { open: "never", outputFolder: "playwright-report/interaction" }]],
  outputDir: "test-results/interaction",
  timeout: 30_000,
  expect: {
    timeout: 10_000,
  },
  use: {
    baseURL: API_BASE_URL,
    extraHTTPHeaders: {
      Accept: "application/json",
    },
  },
});
