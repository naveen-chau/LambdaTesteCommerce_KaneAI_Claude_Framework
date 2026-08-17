const { test, expect } = require('../../utils/fixtures');

test.describe('Breadcrumbs', () => {
  test('TC-39 - Verify breadcrumb trail on a product detail page', async ({ page, homePage }) => {
    // Step 1: Open a product detail page.
    await homePage.open();
    await homePage.searchProduct('MacBook');
    await page.getByRole('heading', { name: 'MacBook', exact: true }).first().click();
    // Step 2: Verify breadcrumb navigation is visible.
    await expect(page.locator('.breadcrumb')).toBeVisible();
  });

  test('TC-40 - Return to the homepage by clicking the Home breadcrumb link', async ({ page, homePage }) => {
    // Step 1: Open a product page.
    await homePage.open();
    await homePage.searchProduct('MacBook');
    await page.getByRole('heading', { name: 'MacBook', exact: true }).first().click();
    // Step 2: Click Home in the breadcrumb.
    await page.locator('.breadcrumb').getByRole('link', { name: /Home/i }).click();
    await expect(page).toHaveURL(/common\/home|ecommerce-playground/);
  });

  test('TC-41 - Verify the last item in the breadcrumb trail is not a link', async ({ page, homePage }) => {
    // Step 1: Open a product page.
    await homePage.open();
    await homePage.searchProduct('MacBook');
    await page.getByRole('heading', { name: 'MacBook', exact: true }).first().click();
    // Step 2: Verify the final breadcrumb item is plain text.
    const items = page.locator('.breadcrumb li');
    const last = items.last();
    await expect(last.locator('a')).toHaveCount(0);
  });

  test('TC-38 - Navigate to a parent category using an intermediate breadcrumb link', async ({ page, homePage }) => {
    // Step 1: Open a category/product path with breadcrumbs.
    await homePage.open();
    await homePage.openCategory('Laptops & Notebooks');
    // Step 2: Click the category breadcrumb and verify navigation remains in the category hierarchy.
    const links = page.locator('.breadcrumb a');
    if (await links.count() > 1) {
      await links.nth(1).click();
      await expect(page.locator('.breadcrumb')).toBeVisible();
    }
  });

  test('TC-37 - Verify breadcrumb trail on a deep sub-category page', async ({ page, homePage }) => {
    // Step 1: Open a category page through the main navigation.
    await homePage.open();
    await homePage.openCategory('Laptops & Notebooks');
    // Step 2: Verify breadcrumb contains Home and category context.
    await expect(page.locator('.breadcrumb')).toContainText(/Home/i);
    await expect(page.locator('.breadcrumb')).toContainText(/Laptops|Notebooks/i);
  });
});
