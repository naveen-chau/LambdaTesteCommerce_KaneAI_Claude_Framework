const { test, expect } = require('../../utils/fixtures');
const { data } = require('../../utils/testData');

test.describe('Password Recovery', () => {
  
  test('TC-58 - Attempt a password reset for an unregistered email address', async ({ loginPage }) => {
    // Step 1: Open password recovery.
    await loginPage.open();
    // Step 2: Request reset for an address that is not registered.
    await loginPage.requestPasswordReset(data.invalid.email);
    // Step 3: Verify the application reports that the address is not recognized.
    await expect(loginPage.warning).toContainText(/not found in our records/i);
  });

  test('TC-57 - Request a password reset for a registered email address', async ({ loginPage }) => {
    test.skip(!process.env.TEST_EMAIL, 'Set TEST_EMAIL to a registered account email.');
    // Step 1: Submit the registered email to the password-reset form.
    await loginPage.open();
    await loginPage.requestPasswordReset(process.env.TEST_EMAIL);
    // Step 2: Verify the request was accepted by the application.
    await expect(loginPage.success).toContainText(/link has been sent your email address/i);
    // Email delivery itself is intentionally not asserted because no test-mailbox integration was supplied.
  });
});
