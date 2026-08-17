const { AccountPage } = require('../../pages/AccountPage');
const { test, expect } = require('../../utils/fixtures');
const { data, uniqueEmail } = require('../../utils/testData');

test.describe('Registration', () => {
  test('TC-23 - Register a new user, log out, and log back in', async ({ registerPage, loginPage, accountPage }) => {
    const email = uniqueEmail();
    const password = 'Playwright@123';
    // Step 1: Open the registration page and create a unique test user.
    await registerPage.open();
    await registerPage.fillRegistration({
      firstName: 'Playwright',
      lastName: 'User',
      email,
      telephone: data.guest.telephone,
      password,
    });
    await registerPage.CheckPrivacyPolicy();
    await registerPage.submit();
    // Step 2: Account created click on Continue to proceed to Accountpage
    await accountPage.proceedtoAccount();
    // Step 3: Verify the account was created.
    await expect(accountPage.accountHeading).toBeVisible();
    // Step 4: Log out and log back in with the newly created credentials.
    await accountPage.logoutUser();
    await loginPage.open();
    await loginPage.login(email, password);
    await expect(accountPage.accountHeading).toBeVisible();
  });

  test('TC-24 - Prevent registration with an already registered email address', async ({ registerPage }) => {
    test.skip(!process.env.TEST_EMAIL, 'Set TEST_EMAIL to an existing registered email.');
    // Step 1: Open registration and submit a known existing email.
    await registerPage.open();
    await registerPage.fillRegistration({
      firstName: 'Duplicate',
      lastName: 'User',
      email: process.env.TEST_EMAIL,
      telephone: data.guest.telephone,
      password: 'Playwright@123',
    });
    await registerPage.CheckPrivacyPolicy();
    await registerPage.submit();
    // Step 2: Verify a duplicate-email validation message is displayed.
    await expect(registerPage.page.getByText(/already registered|E-Mail Address is already registered/i)).toBeVisible();
  });

  test('TC-25 - Validate required fields during user registration', async ({ registerPage }) => {
    // Step 1: Open registration and submit without mandatory data.
    await registerPage.open();
    await registerPage.submit();
    // Step 2: Verify required-field validation is shown.
    await expect(registerPage.page.locator('.text-danger, .invalid-feedback').first()).toBeVisible();
  });
});
