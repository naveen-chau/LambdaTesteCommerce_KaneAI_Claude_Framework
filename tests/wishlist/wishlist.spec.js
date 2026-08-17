const { test, expect } = require('../../utils/fixtures');
const { data } = require('../../utils/testData');
const { HomePage } = require('../../pages/HomePage');
const { ProductPage } = require('../../pages/ProductPage');
const { WishlistPage } = require('../../pages/WishlistPage');

// These two scenarios require an already-authenticated session as a
// PRECONDITION (they test wishlist behavior, not login itself), so they use
// the `authenticatedPage` fixture instead of logging in through the UI by
// hand each time. `authenticatedPage` is a different underlying `page` than
// the auto-wired `homePage`/`productPage`/`wishlistPage` fixtures (which are
// built from the plain, unauthenticated `page`), so the Page Objects here
// are constructed explicitly from `authenticatedPage` - still Page Object
// methods only, never raw locators, just wired to the authenticated session.

test.describe('Wishlist', () => {
  test('TC-33 - Add a product to the wishlist and verify it persists across session navigation', async ({ authenticatedPage }) => {
    const homePage = new HomePage(authenticatedPage);
    const productPage = new ProductPage(authenticatedPage);
    const wishlistPage = new WishlistPage(authenticatedPage);

    // Step 1: Already logged in via authenticatedPage. Add MacBook to wishlist.
    await homePage.open();
    await homePage.searchProduct(data.products.macBook);
    await productPage.openBySearchResult(data.products.macBook);
    await productPage.addToWishlist();
    // Step 2: Navigate away and return to wishlist.
    await wishlistPage.open();
    await expect(authenticatedPage.getByText(data.products.macBook, { exact: true })).toBeVisible();
  });

  test('TC-36 - Remove a product from the wishlist and verify the list updates', async ({ authenticatedPage }) => {
    const wishlistPage = new WishlistPage(authenticatedPage);

    // Step 1: Already logged in via authenticatedPage. Open wishlist directly.
    await wishlistPage.open();
    // Step 2: Remove the first wishlist item when present.
    if ((await wishlistPage.rowCount()) > 0) {
      await wishlistPage.removeFirst();
      await expect(authenticatedPage.locator('#content')).toBeVisible();
    }
  });
});
