const { test, expect } = require('../../utils/fixtures');
const { data } = require('../../utils/testData');

test.describe('Login', () => {
  test('TC-26 - Fail login attempt with a valid email and incorrect password', async ({ loginPage }) => {
    // Step 1: Open the account login page.
    await loginPage.open();
    // Step 2: Submit an invalid password for the supplied test email.
    await loginPage.login(process.env.TEST_EMAIL || data.invalid.email, data.invalid.password);
    // Step 3: Verify that the application displays an authentication warning.
    await expect(loginPage.warning).toBeVisible();
  });

  test('TC-27 - Verify session is invalidated after logout', async ({ loginPage, accountPage, page }) => {
    test.skip(!process.env.TEST_EMAIL || !process.env.TEST_PASSWORD, 'Set TEST_EMAIL and TEST_PASSWORD for registered-user scenarios.');
    // Step 1: Log in with a registered test account.
    await loginPage.open();
    await loginPage.login(process.env.TEST_EMAIL, process.env.TEST_PASSWORD);
    await expect(accountPage.accountHeading).toBeVisible();
    // Step 2: Log out and verify the authenticated account page is no longer available.
    await accountPage.logoutUser();
    await expect(page).toHaveURL(/account\/logout|common\/home/);
  });
});
