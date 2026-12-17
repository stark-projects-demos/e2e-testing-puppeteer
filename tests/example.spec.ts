import { StarkScan } from "@stark-lab-inc/puppeteer";
import type { Page } from "puppeteer";

declare global {
  // Provided by jest-puppeteer.
  const page: Page;
}

const projectToken = process.env.STARK_PROJECT_TOKEN;
const itWithToken = projectToken ? it : it.skip;

describe("TeamSync demo page", () => {
  beforeAll(async () => {
    await page.setViewport({ width: 1280, height: 720 });
    await page.goto("https://www.getstark.co/demos/teamsync/");
    await page.waitForSelector("::-p-aria(Try TeamSync)");
  });

  // The TeamSync demo page has known accessibility issues, so these tests set limits that
  // catch regressions. For your own site, lower the limits as you fix issues, aiming for 0.

  it("keeps the whole page within its accessibility limits", async () => {
    const results = await StarkScan(page.mainFrame(), {
      wcagVersion: "2.2",
      conformanceLevel: "AA",
    });

    expect(results.failed).toBeLessThan(30);

    // The Stark Score: the percentage of scanned elements with no violations.
    expect(results.score).toBeGreaterThan(70);

    // Results are also grouped by WCAG guideline. 1.1 is "Text Alternatives".
    expect(results.resultsByCriteria["1.1"]?.failed ?? 0).toBeLessThan(2);
  });

  it("keeps the hero section within its accessibility limits", async () => {
    const results = await StarkScan(page.mainFrame(), {
      elementSelector: "#Hero",
      // "surface" (the default) scans only the element, "shallow" adds its direct
      // children, and "deep" scans everything inside it.
      scanDepth: "deep",
    });

    expect(results.failed).toBeLessThan(5);
  });

  it("keeps high severity accessible name issues within limits", async () => {
    const results = await StarkScan(page.mainFrame(), {
      severity: ["high"],
      category: ["Accessible Names"],
    });

    expect(results.failed).toBeLessThan(2);
  });

  // Skipped unless STARK_PROJECT_TOKEN is set.
  itWithToken("sends results to Stark", async () => {
    // Each scan you send needs a name that is unique within your Stark project. The page's
    // URL is sent along with the results.
    await StarkScan(page.mainFrame(), {
      sendResults: "errorOnFailure",
      name: "TeamSync home page (Puppeteer)",
      token: projectToken!,
    });
  });
});
