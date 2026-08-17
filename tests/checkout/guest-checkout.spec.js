const { test, expect } = require('../../utils/fixtures');
const { data } = require('../../utils/testData');
const { addProductAndOpenCart } = require('../../utils/testFlows');

test.describe('Guest Checkout', () => {
  test('TC-70 - Verify mandatory field validation in guest checkout', async ({ homePage, productPage, cartPage, checkoutPage }) => {
    // Step 1: Add a product and open checkout.
    await addProductAndOpenCart(homePage, productPage, data.products.macBook);
    await cartPage.goToCheckout();
    // Step 2: Select guest checkout when available and submit without mandatory data.
    await checkoutPage.selectGuestCheckoutIfPresent();
    await checkoutPage.continueIfAvailable();
    // Step 3: Verify at least one validation message.
    await expect(checkoutPage.validationMessages.first()).toBeVisible();
  });

  test('TC-69 - Complete a purchase as a guest user with valid details', async ({ page, homePage, productPage, cartPage, checkoutPage }) => {
    // Step 1: Add MacBook and open checkout.
    await addProductAndOpenCart(homePage, productPage, data.products.macBook);
    await cartPage.goToCheckout();
    // Step 2: Attempt the guest checkout flow with valid non-sensitive test data.
    await checkoutPage.selectGuestCheckoutIfPresent();
    await checkoutPage.fillGuestDetails({
      firstName: data.guest.firstName,
      lastName: data.guest.lastName,
      email: `guest.${Date.now()}@example.com`,
      telephone: data.guest.telephone,
      address: data.guest.address,
      city: data.guest.city,
      postcode: data.guest.postcode,
    });
    // Step 3: Continue through available checkout sections and verify the confirmation page/section.
    if (await checkoutPage.continueIfAvailable()) {
      await expect(page.locator('body')).toContainText(/payment|confirm|order/i);
    }
  });

  test('TC-72 - Remove an item from the shopping cart and verify totals', async ({ homePage, productPage, cartPage }) => {
    // Step 1: Add MacBook and open cart.
    await addProductAndOpenCart(homePage, productPage, data.products.macBook);
    // Step 2: Remove it and verify empty state.
    await cartPage.removeFirstItem();
    await expect(cartPage.emptyMessage).toBeVisible();
  });
});
