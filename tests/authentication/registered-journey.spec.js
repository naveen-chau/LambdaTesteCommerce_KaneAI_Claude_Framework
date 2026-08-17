const { test, expect } = require('../../utils/fixtures');
const { data, uniqueEmail } = require('../../utils/testData');
const { addProductAndOpenCart } = require('../../utils/testFlows');

test('TC-59 - Complete the full registered user journey from registration to checkout', async ({ page, registerPage, homePage, productPage, cartPage, accountPage }) => {
  const email = uniqueEmail('registered');
  const password = 'Playwright@123';
  // Step 1: Register a fresh user.
  await registerPage.open();
  await registerPage.fillRegistration({
    firstName: 'Registered',
    lastName: 'Journey',
    email,
    telephone: data.guest.telephone,
    password
  });
  await registerPage.CheckPrivacyPolicy();
  await registerPage.submit();
  // Step 2: Verify account creation.
  await accountPage.proceedtoAccount();
  await expect(accountPage.accountHeading).toBeVisible();
  // Step 3: Shop for a product and add it to the cart.
  await addProductAndOpenCart(homePage, productPage, data.products.macBook);
  // Step 4: Open checkout and verify the authenticated checkout flow is available.
  await cartPage.goToCheckout();
  await expect(page.locator('body')).toContainText(/checkout|payment/i);
});
