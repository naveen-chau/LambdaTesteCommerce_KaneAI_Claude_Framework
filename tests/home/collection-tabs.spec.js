const { test, expect } = require('../../utils/fixtures');

test.describe('Top Collection Tabs', () => {
  test('TC-60 - Verify Popular tab is active by default on homepage load', async ({ homePage, page }) => {
    // Step 1: Open the homepage and scroll to Top Collection.
    await homePage.open();
    await homePage.scrollToTopCollection();
    // Step 2: Verify Popular is active and its product grid is visible.
    await expect(homePage.collectionTab('Popular')).toHaveClass(/active/);
    await expect(page.locator('.product-grid, .product-thumb').first()).toBeVisible();
  });

  test('TC-61 - Switch to Latest tab and verify product display changes', async ({ homePage, page }) => {
    // Step 1: Open Top Collection and select Latest.
    await homePage.open();
    await homePage.scrollToTopCollection();
    await homePage.selectCollectionTab('Latest');
    // Step 2: Verify Latest is active and products are visible.
    await expect(homePage.collectionTab('Latest')).toHaveClass(/active/);
    await expect(page.locator('.product-grid, .product-thumb').first()).toBeVisible();
  });

  test('TC-62 - Switch to Best Seller tab and verify product display changes', async ({ homePage, page }) => {
    // Step 1: Open Top Collection and select Best Seller.
    await homePage.open();
    await homePage.scrollToTopCollection();
    await homePage.selectCollectionTab('Best seller');
    // Step 2: Verify the selected tab and product grid.
    await expect(homePage.collectionTab('Best seller')).toHaveClass(/active/);
    await expect(page.locator('.product-grid, .product-thumb').first()).toBeVisible();
  });

  test('TC-63 - Cycle through all collection tabs and verify content updates correctly', async ({ homePage, page }) => {
    // Step 1: Cycle through Latest, Best Seller and Popular.
    await homePage.open();
    await homePage.scrollToTopCollection();
    for (const tab of ['Latest', 'Best seller', 'Popular']) {
      await homePage.selectCollectionTab(tab);
      await expect(homePage.collectionTab(tab)).toHaveClass(/active/);
      await expect(page.locator('.product-grid, .product-thumb').first()).toBeVisible();
    }
  });
});
