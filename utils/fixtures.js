const fs = require('fs');
const path = require('path');
const { test: base, expect } = require('@playwright/test');
const { HomePage } = require('../pages/HomePage');
const { LoginPage } = require('../pages/LoginPage');
const { RegisterPage } = require('../pages/RegisterPage');
const { SearchPage } = require('../pages/SearchPage');
const { ProductPage } = require('../pages/ProductPage');
const { CartPage } = require('../pages/CartPage');
const { CheckoutPage } = require('../pages/CheckoutPage');
const { WishlistPage } = require('../pages/WishlistPage');
const { ComparePage } = require('../pages/ComparePage');
const { AccountPage } = require('../pages/AccountPage');
const logger = require('./logger');

const STORAGE_STATE_PATH = path.join(__dirname, '..', 'playwright', '.auth', 'user.json');


/**
 * @typedef {import('@playwright/test').PlaywrightTestArgs &
 *   import('@playwright/test').PlaywrightTestOptions & {
 *     homePage: import('../pages/HomePage').HomePage,
 *     loginPage: import('../pages/LoginPage').LoginPage,
 *     registerPage: import('../pages/RegisterPage').RegisterPage,
 *     searchPage: import('../pages/SearchPage').SearchPage,
 *     productPage: import('../pages/ProductPage').ProductPage,
 *     cartPage: import('../pages/CartPage').CartPage,
 *     checkoutPage: import('../pages/CheckoutPage').CheckoutPage,
 *     wishlistPage: import('../pages/WishlistPage').WishlistPage,
 *     comparePage: import('../pages/ComparePage').ComparePage,
 *     accountPage: import('../pages/AccountPage').AccountPage,
 *     authenticatedContext: import('@playwright/test').BrowserContext,
 *     authenticatedPage: import('@playwright/test').Page,
 *   }} TestFixtures
 */
 
/** @type {import('@playwright/test').TestType<TestFixtures, {}>} */


const test = base.extend({
  homePage: async ({ page }, use) => use(new HomePage(page)),
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  registerPage: async ({ page }, use) => use(new RegisterPage(page)),
  searchPage: async ({ page }, use) => use(new SearchPage(page)),
  productPage: async ({ page }, use) => use(new ProductPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutPage: async ({ page }, use) => use(new CheckoutPage(page)),
  wishlistPage: async ({ page }, use) => use(new WishlistPage(page)),
  comparePage: async ({ page }, use) => use(new ComparePage(page)),
  accountPage: async ({ page }, use) => use(new AccountPage(page)),

  // ---------------------------------------------------------------------
  // Authenticated session, reused via Playwright's storageState.
  //
  // Problem: several tests (wishlist persistence, wishlist removal) need
  // to start from "already logged in" as a PRECONDITION, not as the thing
  // under test. Previously those specs logged in through the UI by hand,
  // once per test, with the login steps copy-pasted inline. That's slow
  // (a full login round-trip per test) and it's the same duplication
  // problem testFlows.js solves for cart/compare - just for auth.
  //
  // Fix: log in through the UI exactly ONCE per test run, save the
  // resulting storageState (cookies + local storage) to disk, and every
  // test after that reuses the saved state to get a logged-in `page`
  // for free. This is the standard Playwright pattern for auth reuse.
  //
  // Gated behind TEST_EMAIL/TEST_PASSWORD exactly like the existing
  // test.skip() calls elsewhere in the suite - if credentials aren't
  // configured, tests requesting this fixture skip with the same message
  // convention already used across the framework, instead of failing.
  authenticatedContext: async ({ browser }, use, testInfo) => {
    test.skip(
      !process.env.TEST_EMAIL || !process.env.TEST_PASSWORD,
      'Set TEST_EMAIL and TEST_PASSWORD for registered-user scenarios.'
    );

    if (!fs.existsSync(STORAGE_STATE_PATH)) {
      fs.mkdirSync(path.dirname(STORAGE_STATE_PATH), { recursive: true });
      const setupContext = await browser.newContext();
      const setupPage = await setupContext.newPage();
      const login = new LoginPage(setupPage);
      await login.open();
      await login.login(process.env.TEST_EMAIL, process.env.TEST_PASSWORD);
      await setupContext.storageState({ path: STORAGE_STATE_PATH });
      await setupContext.close();
      logger.info(`Saved authenticated storageState to ${STORAGE_STATE_PATH}`);
    }

    const context = await browser.newContext({ storageState: STORAGE_STATE_PATH });
    await use(context);
    await context.close();
  },

  // A ready-to-use logged-in page, built on top of authenticatedContext.
  // Tests that need "start already logged in" ask for this instead of `page`.
  authenticatedPage: async ({ authenticatedContext }, use) => {
    const authedPage = await authenticatedContext.newPage();
    await use(authedPage);
    await authedPage.close();
  },
});

// ---------------------------------------------------------------------
// Minimal pass/fail/duration logging per test. This is the framework's
// only logging layer (see utils/logger.js) - intentionally thin rather
// than a custom reporter, per the project's "prefer Playwright-native
// over custom abstractions" principle. It supplements, not replaces,
// the trace/video/screenshot artifacts Playwright already captures.
test.afterEach(async ({}, testInfo) => {
  const outcome = testInfo.status === testInfo.expectedStatus ? 'PASSED' : 'FAILED';
  logger.info(`${outcome} - "${testInfo.title}" (${testInfo.duration}ms)`);
});

module.exports = { test, expect };
