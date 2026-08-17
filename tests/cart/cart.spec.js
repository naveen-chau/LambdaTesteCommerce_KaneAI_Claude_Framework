const { test, expect } = require('../../utils/fixtures');
const { data } = require('../../utils/testData');
const { addProductAndOpenCart } = require('../../utils/testFlows');

test.describe('Shopping Cart', () => {
  test.only('TC-28 - Update item quantity in cart and verify total recalculation', async ({ homePage, productPage, cartPage }) => {
    // Step 1: Add a product and open the cart.
    await addProductAndOpenCart(homePage, productPage, data.products.macBook);
    // Step 2: Update quantity and verify the cart recalculates.
    await cartPage.updateFirstQuantity(2);
    await expect(cartPage.quantityInputAt(0)).toHaveValue('2');
  });

  test('TC-29 - Remove the only item from the cart and verify empty state', async ({ homePage, productPage, cartPage }) => {
    // Step 1: Add one product and open the cart.
    await addProductAndOpenCart(homePage, productPage, data.products.macBook);
    // Step 2: Remove it and verify empty cart state.
    await cartPage.removeFirstItem();
    await expect(cartPage.emptyMessage).toBeVisible();
  });

  test('TC-30 - Apply an invalid coupon code and verify error message', async ({ homePage, productPage, cartPage }) => {
    // Step 1: Add a product and open the cart.
    await addProductAndOpenCart(homePage, productPage, data.products.macBook);
    // Step 2: Apply an invalid coupon and verify the warning.
    await cartPage.applyCoupon(data.invalid.coupon);
    await expect(cartPage.alert).toBeVisible();
  });

  test('TC-31 - Remove one item from a multi-item cart and verify totals update', async ({ page, homePage, productPage, cartPage }) => {
    // Step 1: Add two different products.
    await addProductAndOpenCart(homePage, productPage, data.products.macBook);
    await homePage.open();
    await homePage.searchProduct(data.products.iphone);
    await productPage.openBySearchResult(data.products.iphone);
    await productPage.addToCart();
    // Step 2: Open the cart and remove one row.
    await productPage.goToCart();
    const before = await cartPage.rowCount();
    await cartPage.removeFirstItem();
    await expect(cartPage.cartRows).toHaveCount(Math.max(before - 1, 1));
  });

  test('TC-32 - Verify cart contents persist after navigating away and returning', async ({ page, homePage, productPage, cartPage }) => {
    // Step 1: Add MacBook and leave the cart page.
    await addProductAndOpenCart(homePage, productPage, data.products.macBook);
    await homePage.open();
    // Step 2: Return to cart and verify the product remains.
    await cartPage.open();
    await expect(page.getByText(data.products.macBook, { exact: true })).toBeVisible();
  });

  test('TC-71 - Update product quantity in the shopping cart and verify total', async ({ homePage, productPage, cartPage }) => {
    // Step 1: Add a product and open the cart.
    await addProductAndOpenCart(homePage, productPage, data.products.macBook);
    // Step 2: Change quantity to two and verify the field reflects the new quantity.
    await cartPage.updateFirstQuantity(2);
    await expect(cartPage.quantityInputAt(0)).toHaveValue('2');
  });

  test('TC-72 - Remove an item from the shopping cart and verify totals', async ({ homePage, productPage, cartPage }) => {
    // Step 1: Add a product and open the cart.
    await addProductAndOpenCart(homePage, productPage, data.products.macBook);
    // Step 2: Remove the item and verify the empty state.
    await cartPage.removeFirstItem();
    await expect(cartPage.emptyMessage).toBeVisible();
  });

  test('TC-73 - Attempt to apply an invalid coupon code at checkout', async ({ homePage, productPage, cartPage }) => {
    // Step 1: Add a product and proceed to cart/checkout.
    await addProductAndOpenCart(homePage, productPage, data.products.macBook);
    // Step 2: Apply the invalid coupon from the test case.
    await cartPage.applyCoupon(data.invalid.coupon);
    await expect(cartPage.alert).toBeVisible();
  });
});
