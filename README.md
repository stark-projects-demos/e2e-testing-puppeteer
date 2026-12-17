# Puppeteer E2E Testing Demo

This repository shows how to add Stark accessibility scans to a test suite that uses Puppeteer and Jest, using [`@stark-lab-inc/puppeteer`](https://www.npmjs.com/package/@stark-lab-inc/puppeteer).

## Add Stark to your own project

1. Install the package from the public npm registry. You don't need an access token or any registry configuration:

   ```bash
   npm install --save-dev @stark-lab-inc/puppeteer
   ```

2. Call `StarkScan` with the frame you want to scan, [from your tests](tests/example.spec.ts):

   ```typescript
   import { StarkScan } from "@stark-lab-inc/puppeteer";

   it("is accessible", async () => {
     await page.goto("https://example.com/");

     const results = await StarkScan(page.mainFrame());

     expect(results.failed).toBe(0);
   });
   ```

Moving from `@stark-ci/puppeteer`? Follow the [migration steps](https://www.npmjs.com/package/@stark-lab-inc/puppeteer#migrating-from-stark-cipuppeteer).

## Run this demo

You need Node.js 24 or later.

1. Clone the repository:

   ```bash
   git clone https://github.com/stark-projects-demos/e2e-testing-puppeteer.git
   cd e2e-testing-puppeteer
   ```

2. Install the dependencies:

   ```bash
   npm install
   ```

3. Optional: to send results to Stark, copy `.env.example` to `.env` and set `STARK_PROJECT_TOKEN` to your project's token, which you can find in your project in the Stark web app. Without a token, the test that sends results is skipped.

4. Run the tests:

   ```bash
   npm test
   ```

This demo uses TypeScript 6 because `ts-jest` doesn't support TypeScript 7 yet.

## What the tests show

The tests in [`tests/example.spec.ts`](tests/example.spec.ts) scan the [TeamSync demo page](https://www.getstark.co/demos/teamsync/), which has known accessibility issues. They show how to:

- **Scan a whole page** against a WCAG version and conformance level (`wcagVersion`, `conformanceLevel`), then check the number of failures, the Stark Score and the results for one WCAG guideline.
- **Scan part of a page** with `elementSelector` and `scanDepth`.
- **Focus on certain issues** with `severity` (`high`, `medium`, `low`) and `category` (such as `Accessible Names` or `Color & Contrast`). These filter the result counts, but not the Stark Score.
- **Send results to Stark** with `sendResults`, `name` and `token`. The page's URL is sent too, so Stark can group results by page. `"errorOnFailure"` fails the test if the upload fails; use `true` to ignore upload failures.

The limits in the tests leave some room above the page's current number of issues, so a test fails only when issues build up. On your own site, set limits close to your current numbers and lower them as you fix issues.

To send results from CI, store the token as a secret and expose it to the test step as the `STARK_PROJECT_TOKEN` environment variable.

See the [package documentation](https://www.npmjs.com/package/@stark-lab-inc/puppeteer) for what each option does and exactly what is sent to Stark.
