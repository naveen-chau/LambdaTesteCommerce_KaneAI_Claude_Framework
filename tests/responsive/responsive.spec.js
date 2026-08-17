const { test, expect } = require('../../utils/fixtures');

test.describe('Responsive and Browser Coverage', () => {
  test('TC-42 - Verify homepage renders correctly on desktop Chrome', async ({ page }) => {
    // Step 1: Load the homepage in Chromium.
    await page.goto('/');
    // Step 2: Verify core homepage content renders.
    await expect(page.getByRole('textbox', { name: /Search For Products/i })).toBeVisible();
    await expect(page.getByText(/Top Trending Categories/i)).toBeVisible();
  });

  test('TC-43 - Verify homepage renders correctly on mobile Safari', async ({ page }) => {
    test.skip(test.info().project.name !== 'mobile-webkit', 'Run with mobile-webkit project for the mobile Safari-equivalent scenario.');
    // Step 1: Load the homepage in mobile WebKit.
    await page.goto('/');
    // Step 2: Verify core mobile content renders.
    await expect(page.getByRole('textbox', { name: /Search For Products/i })).toBeVisible();
  });

  test('TC-44 - Verify product search and add to cart flow on desktop Firefox', async ({ page, homePage }) => {
    test.skip(test.info().project.name !== 'firefox', 'Run with firefox project for the desktop Firefox scenario.');
    // Step 1: Search for a product in Firefox.
    await homePage.open();
    await homePage.searchProduct('MacBook');
    await page.getByRole('heading', { name: 'MacBook', exact: true }).first().click();
    // Step 2: Add to cart and verify confirmation.
    await page.locator('#button-cart, button:has-text("Add to Cart")').first().click();
    await expect(page.locator('.alert-success, [role="alert"]').first()).toBeVisible();
  });

  test('TC-45 - Verify checkout page renders correctly on tablet Chrome', async ({ page }) => {
    test.skip(test.info().project.name !== 'tablet-chromium', 'Run with tablet-chromium project for the tablet scenario.');
    // Step 1: Open the checkout page in tablet Chromium.
    await page.goto('/index.php?route=checkout/checkout');
    // Step 2: Verify the checkout page can render.
    await expect(page.locator('body')).toContainText(/checkout|shopping cart/i);
  });

  test('TC-46 - Verify mega menu functionality on desktop Edge', async ({ page, homePage }) => {
    test.skip('Playwright Edge is not configured by default; use the Chromium project with Microsoft Edge if required.');
    // Step 1: Open the desktop menu.
    await homePage.open();
    await homePage.shopByCategory.click();
    // Step 2: Verify category menu items render.
    await expect(page.getByRole('link', { name: /Laptops & Notebooks/i })).toBeVisible();
  });
});
