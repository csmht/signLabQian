import { test, expect } from "@playwright/test";
import { runAudit, assertThresholds } from "./lighthouse-helper";
import { FRONTEND_BASE_URL } from "../../playwright.shared";

const DEFAULT_THRESHOLDS = {
  performance: 50,
  accessibility: 75,
  "best-practices": 80,
  seo: 70,
};

const pages = [
  { name: "Home", path: "/" },
  // Add more pages as needed:
  // { name: "Login", path: "/login" },
  // { name: "Courses", path: "/courses" },
];

for (const page of pages) {
  test(`${page.name} (${page.path}) performance audit`, async () => {
    const url = `${FRONTEND_BASE_URL}${page.path}`;
    const result = await runAudit(url);
    assertThresholds(result, DEFAULT_THRESHOLDS);

    // Always assert basic checks so the test has explicit expectations
    for (const [category, threshold] of Object.entries(DEFAULT_THRESHOLDS)) {
      expect(
        result.scores[category],
        `${category} score should be >= ${threshold}`,
      ).toBeGreaterThanOrEqual(threshold);
    }
  });
}
