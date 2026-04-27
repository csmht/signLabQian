import { defineConfig } from "@playwright/test";
import { FRONTEND_BASE_URL, FRONTEND_PORT } from "./playwright.shared";

export default defineConfig({
  testDir: "./tests/lighthouse",
  fullyParallel: false,
  workers: 1,
  reporter: [["html", { open: "never", outputFolder: "playwright-report/lighthouse" }]],
  outputDir: "test-results/lighthouse",
  timeout: 120_000,
  use: {
    baseURL: FRONTEND_BASE_URL,
  },
  projects: [
    {
      name: "lighthouse",
      use: {},
    },
  ],
  webServer: {
    command: `pnpm dev --port ${FRONTEND_PORT}`,
    url: `${FRONTEND_BASE_URL}/`,
    reuseExistingServer: true,
    timeout: 120 * 1000,
  },
});
