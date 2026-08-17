# LambdaTest ECommerce V2 — Playwright JavaScript Framework

A maintainable Playwright JavaScript automation framework for the LambdaTest ECommerce Playground, built with Page Object Model and Playwright's native fixture system.

Live application: https://ecommerce-playground.lambdatest.io/

## Goals

- Automate the supplied 56 manual test cases.
- Preserve every CSV Test Case ID.
- Use Page Object Model, with zero raw locators inside test files.
- Keep tests readable for a junior SDET and reviewable by a senior SDET.
- Prefer Playwright-native features (fixtures, storageState, auto-waiting) over custom framework abstractions.
- Avoid hard waits and brittle XPath.

## Tech Stack

- JavaScript, Node.js
- Playwright Test
- Page Object Model
- GitHub Actions (CI)
- Jenkins (CI)
- Git/GitHub

## Project Structure

```text
pages/                    Page Objects (all locators + UI actions live here)
tests/                     Tests grouped by business area
  authentication/          login, registration, password recovery, full journey
  cart/                     cart.spec.js
  checkout/                 guest-checkout.spec.js
  home/                      banner, collection-tabs
  product/                   search, breadcrumbs, pagination, product-details
  responsive/                cross-browser/device coverage
  wishlist/                  wishlist.spec.js
  compare/                   compare.spec.js
test-data/                 Reusable static test data (testData.json)
utils/
  fixtures.js               test.extend() — Page Object DI + authenticatedPage/Context
  testData.js                data re-export + uniqueEmail() generator
  testFlows.js                shared multi-step flows (add-to-cart, add-to-compare)
  logger.js                   minimal pass/fail/duration logging
.github/workflows/          GitHub Actions CI pipeline
Jenkinsfile                 Jenkins declarative pipeline
playwright.config.js        Playwright configuration
automation-coverage.csv     Traceability from CSV test cases to automation
```

## Installation

```bash
npm install
npx playwright install
```

Copy `.env.example` to `.env` and populate only test credentials — loaded automatically via `dotenv` in `playwright.config.js`. Never commit `.env`.

```text
BASE_URL=https://ecommerce-playground.lambdatest.io
TEST_EMAIL=<registered test account>
TEST_PASSWORD=<registered test account password>
```

## Run Tests

```bash
npx playwright test
npx playwright test --headed
npx playwright test --debug
npm run test:chromium
npm run test:firefox
npm run test:webkit
npm run test:tablet
npm run test:mobile
npm run test:ci        # what CI runs — Chromium only, CI retry/worker profile
npm run report
```

## Browser & Device Projects

All five configured projects are active in `playwright.config.js` (previously only Chromium was enabled while the README and npm scripts already referenced the others — that mismatch is fixed):

- `chromium` — Desktop Chrome
- `firefox` — Desktop Firefox
- `webkit` — Desktop Safari-equivalent
- `tablet-chromium` — iPad-equivalent tablet
- `mobile-webkit` — iPhone-equivalent mobile

The Edge-specific CSV scenario (TC-46) remains an explicit `test.skip()` — Edge is not identical to Chromium, and no Edge project is configured. Add one using a locally installed Edge executable to enable it.

## CI/CD

This project runs on two separate CI pipelines, kept independent of each other:

### GitHub Actions

`.github/workflows/playwright.yml` runs on every push/PR to `main`: installs dependencies with `npm ci`, installs browsers, runs the Chromium suite (`npm run test:ci`), and uploads the HTML report plus failure traces/videos as build artifacts. `TEST_EMAIL`/`TEST_PASSWORD` are read from optional GitHub Actions secrets — if unset, credential-gated tests skip in CI exactly as they do locally, rather than failing.

### Jenkins

A self-hosted **Jenkins Pipeline** (declarative, defined as code in [`Jenkinsfile`](./Jenkinsfile)) runs independently of GitHub Actions, triggered automatically on every push to `master` via **Poll SCM**.

**Pipeline stages:**

1. **Checkout** — pulls the latest commit from GitHub using a scoped, read-only Personal Access Token stored as a Jenkins credential.
2. **Install Dependencies** — `npm ci`, using the exact versions locked in `package-lock.json` for reproducible builds.
3. **Install Playwright Browsers** — `npx playwright install --with-deps chromium`, scoped to Chromium for fast CI feedback.
4. **Run Tests** — `npx playwright test --project=chromium`.
5. **Publish Report** — the HTML test report is archived and made viewable directly from the Jenkins build page via the HTML Publisher plugin, regardless of pass/fail (`post { always { ... } }`).

**Trigger:** Jenkins polls the repository every 5 minutes (`H/5 * * * *`) and only starts a build when a new commit is detected. A webhook was intentionally not used here, since this Jenkins instance runs locally and isn't reachable from the public internet — Poll SCM is the practical trade-off for a local CI setup.

**Configuration notes:**

- **NodeJS** is provisioned per-build via the Jenkins NodeJS plugin (`tools { nodejs 'node-lts' }`), so the build doesn't depend on a pre-installed Node version on the host.
- **Headless mode** is explicitly set in `playwright.config.js` to ensure compatibility with the CI environment (no display server available).
- **`forbidOnly: true`** is enabled in `playwright.config.js` as a safety guardrail — any stray `test.only()` left in the codebase will fail the CI build immediately rather than silently skipping the rest of the suite.

**Current status & known issues:**

The pipeline runs the full suite reliably (~13 minutes, Chromium only) and reports results honestly rather than masking failures. As of the latest run: **25 passed, 23 failed, 1 flaky**. The failures are tracked, reproducible (not CI flakiness), and fall into a few known categories:

| Issue | Root cause | Status |
|---|---|---|
| Tooltip-dependent locators (`[data-toggle="tooltip"]`) timing out on Compare/Update/Remove buttons | Elements likely require a hover/JS init before becoming interactable in a fresh headless context | Planned refactor to role/data-testid-based locators |
| Pagination tests landing on wrong page | Test read/interacted with the product grid before it finished rendering | **Fixed** — added explicit `waitFor({ state: 'visible' })` before reading page state |
| Strict-mode violations (e.g. duplicate "Sort By" dropdowns) | Multiple matching elements on page; locator needs to be scoped more specifically | Open |

This list is maintained deliberately — it reflects real, ongoing framework hardening rather than a fully "green" suite that hides underlying selector fragility.

## Authenticated Tests (storageState)

Tests that require an already-logged-in session as a precondition (wishlist persistence/removal) use the `authenticatedPage` fixture in `utils/fixtures.js` instead of logging in through the UI on every test. The first test that needs it logs in once and saves the session to `playwright/.auth/user.json` (gitignored); every subsequent test reuses that saved state. Tests where logging in *is* the thing under test (e.g. TC-27, login/logout) still perform a real UI login — storageState is only used to skip login as unrelated setup, never to skip testing login itself.

## Design Decisions

### Why Page Object Model?

Tests describe the business scenario while Page Objects own UI locators and interactions. This reduces duplicate selectors and makes locator maintenance local. No spec file calls `page.locator()` or `page.getByRole()` directly for reusable elements — everything routes through a Page Object method or property.

### Why `utils/testFlows.js`?

Several scenarios share the same multi-step setup (search → open product → add to cart; search → open product → add to compare). Rather than each spec file defining its own local helper, that flow lives once in `testFlows.js` and is imported everywhere it's needed.

### Why no `waitForTimeout()`?

Playwright assertions and locator actions provide auto-waiting. Arbitrary sleeps make tests slower and less deterministic.

### Why no Allure/Cucumber?

The supplied requirements explicitly prioritize a simple Playwright Test framework. Built-in HTML reporting plus a minimal `utils/logger.js` is enough for this project's scale.

### Why some tests are conditionally skipped?

A few manual cases require external prerequisites that were not supplied, such as a registered account, real email reset verification, or Microsoft Edge specifically. The tests are present and traceable rather than silently omitted.

## Important Validation Note

The application is a live third-party demo. Locators were selected from the publicly observable LambdaTest/OpenCart UI patterns and public Playwright examples. Run the suite locally and use Playwright Inspector for any locator that has changed before relying on it for an interview or demo.

## Coverage

`automation-coverage.csv` maps all 56 CSV test cases to the corresponding Playwright test area.

## GitHub Hygiene

Do not commit:

- `node_modules/`
- `playwright-report/`
- `test-results/`
- `playwright/.auth/` (saved storageState — session data)
- `.env`
- passwords, API keys, access tokens