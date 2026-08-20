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
tests/                    Tests grouped by business area
  authentication/         login, registration, password recovery, full journey
  cart/                   cart.spec.js
  checkout/               guest-checkout.spec.js
  home/                   banner, collection-tabs
  product/                search, breadcrumbs, pagination, product-details
  responsive/             cross-browser/device coverage
  wishlist/               wishlist.spec.js
  compare/                compare.spec.js
test-data/                Reusable static test data (testData.json)
utils/
  fixtures.js             test.extend() — Page Object DI + authenticatedPage/Context
  testData.js             data re-export + uniqueEmail() generator
  testFlows.js            shared multi-step flows (add-to-cart, add-to-compare)
  logger.js               minimal pass/fail/duration logging
.github/workflows/        GitHub Actions CI pipeline
Jenkinsfile               Jenkins declarative pipeline
playwright.config.js      Playwright configuration
automation-coverage.csv   Traceability from CSV test cases to automation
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

All five configured projects are active in `playwright.config.js`:

- `chromium` — Desktop Chrome
- `firefox` — Desktop Firefox
- `webkit` — Desktop Safari-equivalent
- `tablet-chromium` — iPad-equivalent tablet
- `mobile-webkit` — iPhone-equivalent mobile

The Edge-specific CSV scenario (TC-46) remains an explicit `test.skip()` — Edge is not identical to Chromium, and no Edge project is configured. Add one using a locally installed Edge executable to enable it.

## CI/CD

This project runs on two separate CI pipelines, kept independent of each other.

### GitHub Actions

`.github/workflows/playwright.yml` runs on every push/PR to `main`.

The pipeline:

1. Installs dependencies with `npm ci`.
2. Installs Playwright browsers.
3. Runs the Chromium suite using `npm run test:ci`.
4. Uploads the Playwright HTML report as a build artifact.
5. Uploads failure traces/videos as build artifacts.

`TEST_EMAIL` and `TEST_PASSWORD` are read from optional GitHub Actions secrets. If credentials are not configured, credential-gated tests skip in CI exactly as they do locally rather than failing the complete pipeline.

### Jenkins

A self-hosted **Jenkins Pipeline** (declarative, defined as code in [`Jenkinsfile`](./Jenkinsfile)) runs independently of GitHub Actions.

The Jenkins pipeline is triggered automatically when a new commit is detected on `master` through **Poll SCM**.

Note: To open Jenkins in localhost 8090 use code in cmd with the path of jenkins.war
java -jar "C:\Users\DELL\Downloads\jenkins.war" --httpPort=8090

#### Jenkins Pipeline Stages

1. **Checkout**
   - Pulls the latest commit from GitHub.
   - Uses a scoped, read-only Personal Access Token stored as a Jenkins credential.

2. **Install Dependencies**
   - Runs `npm ci`.
   - Uses the exact dependency versions from `package-lock.json` for reproducible builds.

3. **Install Playwright Browsers**
   - Runs:
     ```bash
     npx playwright install --with-deps chromium
     ```
   - Chromium is installed because it is the browser used by the CI profile.

4. **Run Tests**
   - Runs:
     ```bash
     npx playwright test --project=chromium
     ```

5. **Publish Report**
   - Publishes the Playwright HTML report using the Jenkins **HTML Publisher** plugin.
   - The report is published inside the `post { always { ... } }` section so that the report is available even when tests fail.

#### Jenkins Trigger

Jenkins polls the repository every five minutes:

```text
H/5 * * * *
```

A build starts only when a new commit is detected.

A webhook was intentionally not used because this Jenkins instance runs locally and is not reachable from the public internet. Poll SCM is therefore the practical approach for this local CI setup.

#### Jenkins Configuration Notes

- **NodeJS** is provisioned per-build through the Jenkins NodeJS plugin using:
  ```groovy
  tools {
      nodejs 'node-lts'
  }
  ```
  This prevents the pipeline from depending on a specific Node.js installation on the Jenkins host.

- **Headless mode** is explicitly configured in `playwright.config.js` because Jenkins runs without a graphical display server.

- **`forbidOnly: true`** is enabled in `playwright.config.js` as a CI safety guardrail. Any accidental `test.only()` will fail the build instead of silently excluding other tests.

- **HTML Publisher** is used to make the Playwright HTML report directly accessible from the Jenkins build page.

### Jenkins Playwright HTML Report — CSP Configuration

The Playwright HTML report initially appeared as a blank page when opened from Jenkins, even though:

- The Playwright tests executed successfully.
- `playwright-report/index.html` was generated.
- Jenkins successfully published the report directory.

The issue was identified through Chrome DevTools.

The browser console reported errors such as:

```text
Executing inline script violates the following Content Security Policy directive...
```

and:

```text
Failed to read the 'localStorage' property from 'Window':
The document is sandboxed and lacks the 'allow-same-origin' flag.
```

#### Root Cause

The Playwright HTML report is a JavaScript-based application and uses browser storage such as `localStorage`.

Jenkins applies security restrictions when serving generated HTML content. The default sandbox/CSP configuration prevented the Playwright report from executing its JavaScript correctly and accessing `localStorage`.

As a result, the report page loaded but remained blank.

#### Solution Used for This Local Jenkins Environment

Open:

**Jenkins → Manage Jenkins → Script Console**

Run:

```groovy
System.setProperty(
    "hudson.model.DirectoryBrowserSupport.CSP",
    "sandbox allow-same-origin allow-scripts allow-popups; default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; media-src 'self'; font-src 'self'; frame-src 'self' data:;"
)
```

After running the command, perform a hard refresh on the Jenkins report page:

```text
Ctrl + F5
```

The Playwright HTML report should then render normally.

#### Why the CSP Configuration Works

The configuration provides the permissions required by the Playwright HTML report:

- `allow-scripts` — allows the Playwright report's JavaScript application to execute.
- `allow-same-origin` — allows the report to access `localStorage` and operate under its expected origin.
- `allow-popups` — allows report interactions that may open additional views/windows.

This configuration affects the Jenkins environment only. It does not modify the Playwright tests or reporting configuration.

#### Security Consideration

This CSP configuration intentionally relaxes some Jenkins security restrictions and is therefore appropriate for this project's **local/self-hosted learning environment**.

For a shared or production Jenkins server, CSP should be relaxed only as much as required and should be reviewed against the organization's Jenkins security requirements.

### Jenkins Report Troubleshooting

If the Jenkins Playwright report appears blank:

1. Open the published report from the Jenkins build.
2. Press `F12` to open Chrome DevTools.
3. Open the **Console** tab.
4. Refresh the page.
5. Check for CSP, sandbox, JavaScript, or `localStorage` errors.
6. If the error mentions `allow-same-origin`, verify the Jenkins CSP configuration above.
7. Hard-refresh the page using `Ctrl + F5`.

To confirm that Playwright generated the report correctly before troubleshooting Jenkins, run locally:

```bash
npx playwright show-report playwright-report
```

If the report works through the local Playwright server but is blank when opened through Jenkins, the problem is with Jenkins report publishing/security configuration rather than Playwright test execution.

## Current Project Status

The framework is functional and integrated with both GitHub Actions and Jenkins CI. The Jenkins pipeline successfully executes the Chromium suite and publishes the Playwright HTML report.

### Latest Jenkins Execution

- **Browser:** Chromium
- **Total tests:** 49
- **Passed:** 25
- **Failed:** 23
- **Flaky:** 1
- **CI execution time:** approximately 13 minutes
- **HTML report:** Available
- **Jenkins report publishing:** Working

The suite currently reports failures honestly rather than masking or conditionally skipping tests simply to produce a green build.

The remaining failures are tracked below and are treated as framework/application behavior that requires further investigation or selector hardening.

## Known Issues

### 1. Locator and UI Interaction Issues

#### Tooltip-dependent locators

- **Issue:** Locators using `[data-toggle="tooltip"]` time out on Compare, Update, and Remove buttons.
- **Root cause:** Elements may require hover or JavaScript initialization before becoming interactable in a fresh headless context.
- **Status:** Open.
- **Planned action:** Refactor toward stable role-based or `data-testid`-based locators.

#### Strict-mode violations

- **Issue:** Some locators, such as the `Sort By` dropdown, match multiple elements.
- **Root cause:** Multiple matching elements exist on the page and the current locator is not scoped specifically enough.
- **Status:** Open.
- **Planned action:** Scope locators to the appropriate container or component.

### 2. Pagination and Synchronization

#### Pagination tests landing on the wrong page

- **Issue:** Pagination tests previously interacted with the product grid before it had finished rendering.
- **Root cause:** The test read page state before the required UI element was visible.
- **Status:** Fixed.
- **Resolution:** Added explicit:
  ```javascript
  waitFor({ state: 'visible' })
  ```
  before reading the relevant page state.

### 3. Environment and External Dependency Limitations

#### Microsoft Edge scenario — TC-46

- **Issue:** The manual test case specifically requires Microsoft Edge.
- **Reason:** No Edge project is currently configured.
- **Status:** Intentionally skipped.
- **Future action:** Add an Edge project using a locally installed Edge executable if Edge-specific coverage is required.

#### Password recovery involving real email verification

- **Issue:** Some password recovery scenarios require access to a real email inbox.
- **Reason:** The supplied test environment does not provide an external email verification mechanism.
- **Status:** Conditionally skipped.
- **Future action:** Integrate a dedicated test mailbox or email testing service if full end-to-end password recovery coverage is required.

#### Tests requiring pre-existing user credentials

- **Issue:** Some scenarios require a registered user account.
- **Reason:** The test environment does not always provide valid credentials.
- **Status:** Conditionally skipped when credentials are unavailable.
- **Future action:** Supply dedicated test credentials through environment variables or CI secrets.

## Known-Issue Philosophy

The project intentionally maintains this list rather than hiding failures through excessive `test.skip()`, retries, or broad exception handling.

The objective is to clearly distinguish between:

- Actual application/test failures.
- Locator weaknesses.
- Synchronization problems.
- Environment limitations.
- Missing external prerequisites.
- CI infrastructure issues.

This makes the framework more useful for debugging, maintenance, code review, and technical interviews.

## Authenticated Tests (storageState)

Tests that require an already-logged-in session as a precondition, such as wishlist persistence/removal, use the `authenticatedPage` fixture in `utils/fixtures.js` instead of logging in through the UI on every test.

The first test that needs the authenticated fixture logs in once and saves the session to:

```text
playwright/.auth/user.json
```

The file is gitignored.

Subsequent tests reuse the saved authentication state instead of repeating the login flow.

Tests where login itself is the functionality under test — for example TC-27 and login/logout scenarios — still perform a real UI login.

`storageState` is therefore used only to remove unrelated authentication setup from tests; it is never used to bypass testing the login functionality itself.

## Design Decisions

### Why Page Object Model?

Tests describe the business scenario while Page Objects own UI locators and interactions.

This:

- Reduces duplicate selectors.
- Keeps locator maintenance localized.
- Improves test readability.
- Separates test intent from UI implementation.

No spec file calls `page.locator()` or `page.getByRole()` directly for reusable UI elements. Reusable UI interaction routes through a Page Object method or property.

### Why `utils/testFlows.js`?

Several scenarios share the same multi-step setup:

```text
search → open product → add to cart
```

and:

```text
search → open product → add to compare
```

Rather than duplicating these flows across spec files, the shared flow is implemented once in `utils/testFlows.js`.

### Why no `waitForTimeout()`?

Playwright assertions and locator actions provide built-in auto-waiting.

Arbitrary sleeps:

- Make tests slower.
- Introduce unnecessary timing dependencies.
- Can still fail when the application takes longer than the hard-coded delay.

The framework therefore prefers condition-based synchronization.

### Why no Allure/Cucumber?

The supplied requirements prioritize a straightforward Playwright Test framework.

Playwright's built-in HTML reporting combined with the lightweight `utils/logger.js` provides sufficient reporting for this project's scale without introducing unnecessary framework complexity.

### Why some tests are conditionally skipped?

A small number of manual cases require external prerequisites that were not supplied, such as:

- A registered account.
- Access to a real email inbox.
- Real password-reset verification.
- Microsoft Edge specifically.

The tests remain present and traceable rather than being silently removed from the automation suite.

## Important Validation Note

The application is a live third-party demo.

Locators were selected from publicly observable LambdaTest/OpenCart UI patterns and public Playwright examples.

Before relying on the framework for an interview or demonstration:

1. Run the suite locally.
2. Verify the application is available.
3. Use Playwright Inspector when investigating locator failures.
4. Review the current CI failure list.
5. Confirm that external test credentials are valid.

## Coverage

`automation-coverage.csv` maps all 56 CSV test cases to their corresponding Playwright automation area.

This maintains traceability between the original manual test suite and the automated implementation.

## GitHub Hygiene

Do not commit:

- `node_modules/`
- `playwright-report/`
- `test-results/`
- `playwright/.auth/` — saved authentication/session state
- `.env`
- Passwords
- API keys
- Access tokens
- Other secrets

Credentials and secrets should be supplied through environment variables or the appropriate CI secret-management mechanism.
