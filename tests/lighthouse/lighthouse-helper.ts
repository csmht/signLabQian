import { chromium } from "@playwright/test";
import lighthouse from "lighthouse";
import { mkdirSync, writeFileSync } from "fs";
import { resolve } from "path";

const DEBUG_PORT = 9222;
const REPORT_DIR = "lighthouse-report";

export interface AuditOptions {
  onlyCategories?: string[];
  thresholds?: Record<string, number>;
}

export interface AuditResult {
  url: string;
  scores: Record<string, number>;
  reportPath: string;
}

export async function runAudit(
  url: string,
  options?: AuditOptions,
): Promise<AuditResult> {
  const categories = options?.onlyCategories ?? [
    "performance",
    "accessibility",
    "best-practices",
    "seo",
  ];

  const browser = await chromium.launch({
    args: [`--remote-debugging-port=${DEBUG_PORT}`],
  });

  try {
    const runnerResult = await lighthouse(url, {
      port: DEBUG_PORT,
      output: "html",
      onlyCategories: categories,
    });

    if (!runnerResult) throw new Error(`Lighthouse audit failed for ${url}`);

    const { lhr, report } = runnerResult;
    const scores: Record<string, number> = {};

    for (const category of categories) {
      scores[category] = Math.round((lhr.categories[category]?.score ?? 0) * 100);
    }

    // Log scores
    console.log(`\n  ${url}`);
    for (const [name, score] of Object.entries(scores)) {
      console.log(`    ${name}: ${score}/100`);
    }

    // Save HTML report
    mkdirSync(REPORT_DIR, { recursive: true });
    const slug = new URL(url).pathname.replace(/\/+/g, "_") || "_home";
    const reportPath = resolve(REPORT_DIR, `lighthouse${slug}.html`);
    writeFileSync(reportPath, report as string);
    console.log(`    report: ${reportPath}\n`);

    return { url, scores, reportPath };
  } finally {
    await browser.close();
  }
}

export function assertThresholds(
  result: AuditResult,
  thresholds: Record<string, number>,
) {
  const failures: string[] = [];

  for (const [category, minScore] of Object.entries(thresholds)) {
    const actual = result.scores[category];
    if (actual === undefined) {
      failures.push(`${category}: not audited`);
    } else if (actual < minScore) {
      failures.push(`${category}: ${actual} < ${minScore}`);
    }
  }

  if (failures.length > 0) {
    throw new Error(
      `Lighthouse thresholds failed for ${result.url}:\n  ${failures.join("\n  ")}`,
    );
  }
}
