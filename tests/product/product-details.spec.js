const { test, expect } = require('../../utils/fixtures');
const { data } = require('../../utils/testData');

async function openProduct(page, homePage, productName) {
  await homePage.open();
  await homePage.searchProduct(productName);
  await page.getByRole('heading', { name: productName, exact: true }).first().click();
}

test.describe('Product Detail Page', () => {
  test('TC-75 - Add a product to the cart and verify confirmation and cart count', async ({ page, homePage, productPage }) => {
    // Step 1: Open the MacBook product page.
    await openProduct(page, homePage, data.products.macBook);
    // Step 2: Ensure quantity is one and add the product to the cart.
    await productPage.setQuantity(1);
    await productPage.addToCart();
    // Step 3: Verify the success message and cart summary.
    await expect(productPage.successAlert).toContainText(/added .*shopping cart/i);
    await expect(page.getByText(/1 item\(s\)/i).first()).toBeVisible();
  });

  test('TC-77 - Add a product to the wishlist as a guest user', async ({ page, homePage, productPage }) => {
    // Step 1: Open MacBook as a guest and add it to the wish list.
    await openProduct(page, homePage, data.products.macBook);
    await productPage.addToWishlist();
    // Step 2: Verify guest users are asked to log in/create an account.
    await expect(page.locator('.alert, [role="alert"]').filter({ hasText: /login|account/i }).first()).toBeVisible();
    await expect(page.getByText(/Wish List \(0\)/i).first()).toBeVisible();
  });

  test('TC-78 - Add a product to the compare list as a guest user', async ({ page, homePage, productPage, comparePage }) => {
    // Step 1: Open MacBook as a guest and add it to comparison.
    await openProduct(page, homePage, data.products.macBook);
    await productPage.addToCompare();
    // Step 2: Verify the success notification and comparison entry.
    await expect(productPage.successAlert).toContainText(/added MacBook to your product comparison/i);
    await productPage.goToCompare();
    await expect(comparePage.table).toContainText(data.products.macBook);
  });

  test('TC-76 - Verify quantity field rejects non-numeric and zero values', async ({ page, homePage, productPage }) => {
    // Step 1: Open MacBook and verify the default quantity.
    await openProduct(page, homePage, data.products.macBook);
    await expect(productPage.quantity).toHaveValue('1');
    // Step 2: Try zero and verify the cart count does not increase.
    await productPage.setQuantity(0);
    await productPage.addToCart();
    await expect(productPage.successAlert).not.toContainText(/shopping cart/i);
    // Step 3: Try a non-numeric value and verify it is rejected/not added.
    await productPage.setQuantity('abc');
    await productPage.addToCart();
    await expect(productPage.successAlert).not.toContainText(/shopping cart/i);
  });

  test('TC-74 - Verify product price updates when selecting a different product option', async ({ page, homePage, productPage }) => {
    // Step 1: Open a product with configurable options.
    await openProduct(page, homePage, data.products.canon);
    const basePrice = await productPage.price.innerText();
    // Step 2: Select the Red option when it is available.
    const red = productPage.page.locator('select').filter({ hasText: /Red/i }).first();
    await red.selectOption({ label: 'Red' });
    // Step 3: Verify that the displayed price is still available and has been recalculated.
    await expect(productPage.price).toBeVisible();
    await expect(productPage.price).not.toHaveText(basePrice);
  });
});
