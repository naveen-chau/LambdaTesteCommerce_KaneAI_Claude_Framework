const { test, expect } = require('../../utils/fixtures');
const { data } = require('../../utils/testData');

test.describe('Product Search and Sorting', () => {
  test('TC-52 - Search for an existing product and verify relevant results', async ({ homePage, searchPage }) => {
    // Step 1: Search for an existing product.
    await homePage.open();
    await homePage.searchProduct(data.products.macBook);
    // Step 2: Verify the relevant result is displayed.
    await expect(searchPage.product(data.products.macBook)).toBeVisible();
  });

  test('TC-53 - Search for a non-existent product and verify no results message', async ({ homePage, searchPage }) => {
    // Step 1: Search for a product name that does not exist.
    await homePage.open();
    await homePage.searchProduct('ZZZ-NON-EXISTENT-PRODUCT');
    // Step 2: Verify the no-results message.
    await expect(searchPage.noResults).toBeVisible();
  });

  test('TC-54 - Navigate to a product category via the Mega Menu', async ({ homePage, page }) => {
    // Step 1: Open the Shop by Category menu.
    await homePage.open();
    await homePage.openCategory('Laptops & Notebooks');
    // Step 2: Verify the category page loaded.
    await expect(page).toHaveURL(/product\/category/);
    await expect(page.getByRole('heading', { name: /Laptops & Notebooks/i }).first()).toBeVisible();
  });

  test('TC-55 - Sort product results by Price from Low to High', async ({ homePage, searchPage }) => {
    // Step 1: Search for a broad product term.
    await homePage.open();
    await homePage.searchProduct('a');
    // Step 2: Select price low-to-high sorting.
    await searchPage.sortBy('Price (Low > High)');
    // Step 3: Verify results remain visible after sorting.
    await expect(searchPage.results.first()).toBeVisible();
  });

  test('TC-56 - Sort product results by Name from A to Z', async ({ homePage, searchPage }) => {
    // Step 1: Search for a broad product term.
    await homePage.open();
    await homePage.searchProduct('a');
    // Step 2: Select name A-Z sorting.
    await searchPage.sortBy('Name (A - Z)');
    // Step 3: Verify sorted results remain visible.
    await expect(searchPage.results.first()).toBeVisible();
  });
});
